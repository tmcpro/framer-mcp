import WebSocket from 'ws';
import { logger } from './log';
import { ResultMsg, InvokeMsg } from '@shared/protocol';
import { EventEmitter } from 'events';
import { REQUEST_TIMEOUT_MS } from './config';

interface PluginConnection {
    socket: WebSocket;
    secret: string;
    isAlive: boolean;
}

// A simple in-memory registry for plugin connections
const pluginRegistry = new Map<string, PluginConnection>();
// A hub for message passing between the server and plugins
const messageHub = new EventEmitter();
messageHub.setMaxListeners(0);

export function registerPlugin(userId: string, secret: string, socket: WebSocket) {
    const existing = pluginRegistry.get(userId);
    if (existing) {
        logger.info(`Replacing existing WS connection for user ${userId}`);
        existing.socket.terminate();
    }

    pluginRegistry.set(userId, { socket, secret, isAlive: true });
    logger.info(`Plugin registered for user ${userId}`);

    socket.on('pong', () => {
        const conn = pluginRegistry.get(userId);
        if (conn) conn.isAlive = true;
    });

    socket.on('message', (data: WebSocket.Data) => {
        try {
            const message = JSON.parse(data.toString()) as ResultMsg;
            messageHub.emit(message.id, message);
        } catch (e) {
            logger.error('Failed to parse message from plugin', { error: e });
        }
    });

    socket.on('close', () => {
        logger.info(`Plugin connection closed for user ${userId}`);
        pluginRegistry.delete(userId);
    });

    socket.on('error', (error) => {
        logger.error(`Plugin connection error for user ${userId}`, { error });
        pluginRegistry.delete(userId);
    });
}

export function isPluginConnected(userId: string): boolean {
    return pluginRegistry.has(userId);
}

export function getPluginSecret(userId: string): string | undefined {
    return pluginRegistry.get(userId)?.secret;
}

export async function sendToPlugin(userId: string, message: InvokeMsg): Promise<ResultMsg> {
    const connection = pluginRegistry.get(userId);
    if (!connection) {
        return {
            id: message.id,
            ok: false,
            error: { code: 'OFFLINE', message: 'Plugin is not connected' }
        };
    }

    return new Promise((resolve) => {
        const handleResponse = (response: ResultMsg) => {
            clearTimeout(timeout);
            resolve(response);
        };

        const timeout = setTimeout(() => {
            messageHub.removeListener(message.id, handleResponse);
            resolve({
                id: message.id,
                ok: false,
                error: { code: 'TIMEOUT', message: `Plugin did not respond in time (${REQUEST_TIMEOUT_MS}ms)` }
            });
        }, REQUEST_TIMEOUT_MS);

        messageHub.once(message.id, handleResponse);
        connection.socket.send(JSON.stringify(message));
    });
}

// Heartbeat to clean up dead connections
setInterval(() => {
    pluginRegistry.forEach((conn, userId) => {
        if (!conn.isAlive) {
            logger.warn(`Terminating dead connection for user ${userId}`);
            conn.socket.terminate();
            pluginRegistry.delete(userId);
            return;
        }
        conn.isAlive = false;
        conn.socket.ping();
    });
}, 30000);
