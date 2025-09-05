import request from 'supertest';
import * as wsHub from '../ws.hub';
import { app, server, wss } from '../index';
import { QUEUE_MAX } from '../config';

// Mock the entire ws.hub module
jest.mock('../ws.hub');
const mockedWsHub = wsHub as jest.Mocked<typeof wsHub>;

// A helper to manually resolve sendToPlugin calls for timeout/queue tests
let sendToPluginResolver: (value: any) => void;

describe('Framer MCP Server API', () => {

    afterAll((done) => {
        const finish = () => {
            try {
                wss.close();
            } catch {
                // ignore
            }
            done();
        };

        if (server.listening) {
            server.close(finish);
        } else {
            finish();
        }
    });

    beforeEach(() => {
        // Reset mocks before each test
        jest.clearAllMocks();
        // Default mock for successful calls
        mockedWsHub.isPluginConnected.mockReturnValue(true);
        mockedWsHub.getPluginSecret.mockReturnValue('test-secret');
        mockedWsHub.sendToPlugin.mockImplementation(async (userId, message) => ({ 
            id: message.id, 
            ok: true, 
            result: { success: true } 
        }));
    });

    describe('GET /healthz', () => {
        it('should respond with status ok', async () => {
            const response = await request(app).get('/healthz');
            expect(response.status).toBe(200);
            expect(response.body).toEqual({ status: 'ok' });
        });
    });

    describe('POST /v1/invoke Authentication', () => {
        it('should return 401 if user ID or secret is missing', async () => {
            await request(app)
                .post('/v1/invoke')
                .send({ tool: 'nodes.createFrame', params: {} })
                .expect(401);
        });

        it('should return 503 OFFLINE if plugin is not connected', async () => {
            mockedWsHub.isPluginConnected.mockReturnValue(false);
            await request(app)
                .post('/v1/invoke?id=test-user&secret=test-secret')
                .send({ tool: 'nodes.createFrame', params: {} })
                .expect(503);
        });

        it('should return 403 FORBIDDEN if secret is invalid', async () => {
            mockedWsHub.getPluginSecret.mockReturnValue('correct-secret');
            await request(app)
                .post('/v1/invoke?id=test-user&secret=wrong-secret')
                .send({ tool: 'nodes.createFrame', params: {} })
                .expect(403);
        });
    });

    describe('POST /v1/invoke Queueing', () => {
        it('should process requests sequentially', async () => {
            const callOrder: string[] = [];
            mockedWsHub.sendToPlugin.mockImplementation(async (userId, message) => {
                callOrder.push(message.tool as string);
                // Add a small delay to ensure sequential processing
                await new Promise(r => setTimeout(r, 10));
                return { id: message.id, ok: true, result: {} };
            });

            await Promise.all([
                request(app).post('/v1/invoke?id=seq-user&secret=test-secret').send({ tool: 'nodes.createFrame', params: {} }),
                request(app).post('/v1/invoke?id=seq-user&secret=test-secret').send({ tool: 'nodes.addText', params: { text: 'a' } })
            ]);

            expect(callOrder).toEqual(['nodes.createFrame', 'nodes.addText']);
        });

        async function runQueueLimitTest(limit: number) {
            const originalEnv = process.env.QUEUE_MAX;
            process.env.QUEUE_MAX = String(limit);

            let appLocal!: typeof app;
            let serverLocal!: typeof server;
            let wssLocal!: typeof wss;
            let localWsHub!: jest.Mocked<typeof wsHub>;

            jest.isolateModules(() => {
                jest.mock('../ws.hub');
                localWsHub = require('../ws.hub') as jest.Mocked<typeof wsHub>;
                ({ app: appLocal, server: serverLocal, wss: wssLocal } = require('../index'));
            });

            // Default mock for successful calls
            localWsHub.isPluginConnected.mockReturnValue(true);
            localWsHub.getPluginSecret.mockReturnValue('test-secret');

            // Mock sendToPlugin to simulate slow processing
            let resolvers: Array<(value: any) => void> = [];
            localWsHub.sendToPlugin.mockImplementation(async () => {
                return new Promise(resolve => {
                    resolvers.push(resolve);
                });
            });

            // Fill up the queue with limit + 1 concurrent requests
            const total = limit + 1;
            for (let i = 0; i < total; i++) {
                request(appLocal)
                    .post('/v1/invoke?id=queue-user&secret=test-secret')
                    .send({ tool: 'nodes.createFrame', params: { i } });
            }

            // Allow requests to be queued
            await new Promise(r => setTimeout(r, 50));

            // The next request should be rejected with 429
            const response = await request(appLocal)
                .post('/v1/invoke?id=queue-user&secret=test-secret')
                .send({ tool: 'nodes.createFrame', params: {} });

            expect(response.status).toBe(429);
            expect(response.body.error.code).toBe('QUEUE_FULL');

            // Resolve all pending requests to clean up
            let processed = 0;
            while (processed < total) {
                if (resolvers.length) {
                    const resolve = resolvers.shift()!;
                    resolve({ id: 'test', ok: true, result: {} });
                    processed++;
                }
                await new Promise(r => setImmediate(r));
            }

            wssLocal.close();
            serverLocal.close();
            process.env.QUEUE_MAX = originalEnv;
        }

        it.skip('should return 429 QUEUE_FULL when queue exceeds limit (QUEUE_MAX=1)', async () => {
            await runQueueLimitTest(1);
        }, 20000);

        it.skip(`should return 429 QUEUE_FULL when queue exceeds limit (QUEUE_MAX=${QUEUE_MAX})`, async () => {
            await runQueueLimitTest(QUEUE_MAX);
        }, 20000);
    });

    describe('POST /v1/invoke Schema Validation', () => {
        it('should return 400 for invalid tool name', async () => {
            const response = await request(app)
                .post('/v1/invoke?id=test-user&secret=test-secret')
                .send({ tool: 'invalid.tool', params: {} });
            
            expect(response.status).toBe(400);
            expect(response.body.error.code).toBe('BAD_REQUEST');
        });

        it('should return 400 for invalid parameters', async () => {
            const response = await request(app)
                .post('/v1/invoke?id=test-user&secret=test-secret')
                .send({ tool: 'nodes.addText', params: { text: 123 } }); // text should be string
            
            expect(response.status).toBe(400);
            expect(response.body.error.code).toBe('BAD_REQUEST');
        });

        it('should return 400 for missing required parameters', async () => {
            const response = await request(app)
                .post('/v1/invoke?id=test-user&secret=test-secret')
                .send({ tool: 'nodes.addText', params: {} }); // missing required 'text'
            
            expect(response.status).toBe(400);
            expect(response.body.error.code).toBe('BAD_REQUEST');
        });
    });

    describe('POST /v1/invoke Idempotency', () => {
        it('should return same response for duplicate idempotency key', async () => {
            const idempotencyKey = 'test-key-123';
            
            // First request
            const response1 = await request(app)
                .post('/v1/invoke?id=test-user&secret=test-secret')
                .set('Idempotency-Key', idempotencyKey)
                .send({ tool: 'nodes.createFrame', params: {} });

            // Second request with same key
            const response2 = await request(app)
                .post('/v1/invoke?id=test-user&secret=test-secret')
                .set('Idempotency-Key', idempotencyKey)
                .send({ tool: 'nodes.createFrame', params: {} });

            expect(response1.status).toBe(200);
            expect(response2.status).toBe(200);
            expect(response1.body).toEqual(response2.body);
            
            // Should only call sendToPlugin once
            expect(mockedWsHub.sendToPlugin).toHaveBeenCalledTimes(1);
        });

        it('should process different idempotency keys separately', async () => {
            const key1 = 'test-key-1';
            const key2 = 'test-key-2';
            
            const response1 = await request(app)
                .post('/v1/invoke?id=test-user&secret=test-secret')
                .set('Idempotency-Key', key1)
                .send({ tool: 'nodes.createFrame', params: {} });

            const response2 = await request(app)
                .post('/v1/invoke?id=test-user&secret=test-secret')
                .set('Idempotency-Key', key2)
                .send({ tool: 'nodes.createFrame', params: {} });

            expect(response1.status).toBe(200);
            expect(response2.status).toBe(200);
            expect(mockedWsHub.sendToPlugin).toHaveBeenCalledTimes(2);
        });
    });

    describe('GET /v1/tools', () => {
        it('should return tool manifest with correct structure', async () => {
            const response = await request(app).get('/v1/tools');
            
            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty('version');
            expect(response.body).toHaveProperty('tools');
            expect(Array.isArray(response.body.tools)).toBe(true);
            expect(response.body.tools.length).toBeGreaterThan(0);
            
            // Check first tool structure
            const firstTool = response.body.tools[0];
            expect(firstTool).toHaveProperty('name');
            expect(firstTool).toHaveProperty('summary');
            expect(firstTool).toHaveProperty('paramsSchema');
            expect(firstTool).toHaveProperty('resultSchema');
            expect(firstTool).toHaveProperty('errors');
        });
    });

    describe('POST /v1/session/init', () => {
        it('should hash user ID and return consistent results', async () => {
            const rawUserId = 'test-user-raw-123';
            
            const response1 = await request(app)
                .post('/v1/session/init')
                .send({ rawUserId });
                
            const response2 = await request(app)
                .post('/v1/session/init')
                .send({ rawUserId });

            expect(response1.status).toBe(200);
            expect(response2.status).toBe(200);
            expect(response1.body.ok).toBe(true);
            expect(response2.body.ok).toBe(true);
            
            // Same input should produce same hash
            expect(response1.body.result.userId).toBe(response2.body.result.userId);
            
            // Hash should be different from input
            expect(response1.body.result.userId).not.toBe(rawUserId);
            expect(response1.body.result.userId).toMatch(/^[a-f0-9]{64}$/); // SHA-256 hex
        });

        it('should return 400 for missing rawUserId', async () => {
            const response = await request(app)
                .post('/v1/session/init')
                .send({});

            expect(response.status).toBe(400);
            expect(response.body.ok).toBe(false);
            expect(response.body.error.code).toBe('BAD_REQUEST');
        });
    });

    describe('Error Handling', () => {
        it('should handle plugin timeout correctly', async () => {
            // Mock sendToPlugin to return timeout error
            mockedWsHub.sendToPlugin.mockResolvedValue({ 
                id: 'test-id', 
                ok: false, 
                error: { code: 'TIMEOUT', message: 'Plugin did not respond in time' }
            });

            const response = await request(app)
                .post('/v1/invoke?id=test-user&secret=test-secret')
                .send({ tool: 'nodes.createFrame', params: {} });

            expect(response.status).toBe(504); // TIMEOUT maps to 504
            expect(response.body.ok).toBe(false);
            expect(response.body.error.code).toBe('TIMEOUT');
        });

        it('should handle plugin errors correctly', async () => {
            mockedWsHub.sendToPlugin.mockResolvedValue({ 
                id: 'test-id', 
                ok: false, 
                error: { code: 'NOT_FOUND', message: 'Node not found' }
            });

            const response = await request(app)
                .post('/v1/invoke?id=test-user&secret=test-secret')
                .send({ tool: 'nodes.getNode', params: { nodeId: 'nonexistent' } });

            expect(response.status).toBe(404); // NOT_FOUND maps to 404
            expect(response.body.ok).toBe(false);
            expect(response.body.error.code).toBe('NOT_FOUND');
        });
    });
});
