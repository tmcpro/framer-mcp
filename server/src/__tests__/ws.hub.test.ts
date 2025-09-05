import WebSocket from 'ws';
import { registerPlugin, isPluginConnected, getPluginSecret, sendToPlugin } from '../ws.hub';
import { REQUEST_TIMEOUT_MS } from '../config';

// Mock logger to avoid console output during tests
jest.mock('../log', () => ({
    logger: {
        info: jest.fn(),
        warn: jest.fn(),
        error: jest.fn(),
    }
}));

describe('WebSocket Hub', () => {
    let mockSocket: jest.Mocked<WebSocket>;

    beforeEach(() => {
        // Create a mock WebSocket
        mockSocket = {
            send: jest.fn(),
            terminate: jest.fn(),
            on: jest.fn(),
            removeAllListeners: jest.fn(),
        } as any;
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('registerPlugin', () => {
        it('should register a new plugin connection', () => {
            const userId = 'test-user-123';
            const secret = 'test-secret-456';

            registerPlugin(userId, secret, mockSocket);

            expect(isPluginConnected(userId)).toBe(true);
            expect(getPluginSecret(userId)).toBe(secret);
        });

        it('should replace existing plugin connection', () => {
            const userId = 'test-user-123';
            const secret1 = 'secret-1';
            const secret2 = 'secret-2';
            const oldSocket = {
                terminate: jest.fn(),
                on: jest.fn(),
            } as any;

            registerPlugin(userId, secret1, oldSocket);
            registerPlugin(userId, secret2, mockSocket);

            expect(oldSocket.terminate).toHaveBeenCalled();
            expect(getPluginSecret(userId)).toBe(secret2);
        });

        it('should setup socket event handlers', () => {
            const userId = 'test-user-123';
            const secret = 'test-secret-456';

            registerPlugin(userId, secret, mockSocket);

            expect(mockSocket.on).toHaveBeenCalledWith('pong', expect.any(Function));
            expect(mockSocket.on).toHaveBeenCalledWith('message', expect.any(Function));
            expect(mockSocket.on).toHaveBeenCalledWith('close', expect.any(Function));
            expect(mockSocket.on).toHaveBeenCalledWith('error', expect.any(Function));
        });
    });

    describe('isPluginConnected', () => {
        it('should return false for unknown user', () => {
            expect(isPluginConnected('unknown-user')).toBe(false);
        });

        it('should return true for registered user', () => {
            const userId = 'test-user-123';
            const secret = 'test-secret-456';

            registerPlugin(userId, secret, mockSocket);
            expect(isPluginConnected(userId)).toBe(true);
        });
    });

    describe('getPluginSecret', () => {
        it('should return undefined for unknown user', () => {
            expect(getPluginSecret('unknown-user')).toBeUndefined();
        });

        it('should return secret for registered user', () => {
            const userId = 'test-user-123';
            const secret = 'test-secret-456';

            registerPlugin(userId, secret, mockSocket);
            expect(getPluginSecret(userId)).toBe(secret);
        });
    });

    describe('sendToPlugin', () => {
        it('should return OFFLINE error for unregistered user', async () => {
            const userId = 'unknown-user';
            const message = { id: 'test-id', tool: 'nodes.createFrame', params: {} };

            const result = await sendToPlugin(userId, message);

            expect(result.ok).toBe(false);
            if (!result.ok) {
                expect(result.error.code).toBe('OFFLINE');
            }
        });

        it('should send message to connected plugin and await response', async () => {
            const userId = 'test-user-123';
            const secret = 'test-secret-456';
            const message = { id: 'test-id', tool: 'nodes.createFrame', params: {} };

            registerPlugin(userId, secret, mockSocket);

            // Simulate successful plugin response
            const sendPromise = sendToPlugin(userId, message);
            
            // Get the message handler that was registered
            const messageHandler = (mockSocket.on as jest.Mock).mock.calls
                .find(call => call[0] === 'message')[1];

            // Simulate plugin responding
            const pluginResponse = { id: 'test-id', ok: true, result: { nodeId: 'abc123' } };
            setTimeout(() => {
                messageHandler(Buffer.from(JSON.stringify(pluginResponse)));
            }, 10);

            const result = await sendPromise;

            expect(mockSocket.send).toHaveBeenCalledWith(JSON.stringify(message));
            expect(result.ok).toBe(true);
            if (result.ok) {
                expect(result.result).toEqual({ nodeId: 'abc123' });
            }
        });

        it('should timeout if plugin does not respond', async () => {
            const userId = 'test-user-123';
            const secret = 'test-secret-456';
            const message = { id: 'test-id', tool: 'nodes.createFrame', params: {} };

            registerPlugin(userId, secret, mockSocket);

            // Mock sendToPlugin with short timeout using jest's timer mocks
            jest.useFakeTimers();
            
            const sendPromise = sendToPlugin(userId, message);
            
            // Fast-forward time to trigger timeout
            jest.advanceTimersByTime(REQUEST_TIMEOUT_MS + 1000);
            
            const result = await sendPromise;
            
            expect(result.ok).toBe(false);
            if (!result.ok) {
                expect(result.error.code).toBe('TIMEOUT');
            }
            
            jest.useRealTimers();
        }, 10000);

        it('should handle malformed JSON from plugin gracefully', async () => {
            const userId = 'test-user-123';
            const secret = 'test-secret-456';

            registerPlugin(userId, secret, mockSocket);

            // Get the message handler
            const messageHandler = (mockSocket.on as jest.Mock).mock.calls
                .find(call => call[0] === 'message')[1];

            // Should not throw when receiving malformed JSON
            expect(() => {
                messageHandler(Buffer.from('invalid json'));
            }).not.toThrow();
        });
    });
});