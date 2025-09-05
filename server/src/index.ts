import express, { type Request, type Response, type NextFunction } from 'express';
import { createServer } from 'http';
import { WebSocketServer } from 'ws';
import cors from 'cors';
import { PORT, AUTH_PROVIDER } from './config';
import { logger } from './log';
import { registerPlugin, sendToPlugin, isPluginConnected, getPluginSecret } from './ws.hub'; // Added sendToPlugin, isPluginConnected, getPluginSecret
import { AppError, errorToHttp } from './types';
import toolsRouter from './router.tools';
import invokeRouter from './router.invoke';
import sessionRouter from './router.session';
import { nanoid } from 'nanoid'; // Added nanoid
import { getToolManifest } from './manifest';

const app = express();
const server = createServer(app);
const wss = new WebSocketServer({ server });

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.get('/healthz', (req, res) => res.json({ status: 'ok' }));
app.use('/v1', sessionRouter);
app.use('/v1', toolsRouter);
app.use('/v1', invokeRouter);

// Experimental: HTTP JSON-RPC endpoint for MCP-style clients
app.post('/v1/mcp', async (req, res) => {
    try {
        const userId = (req.query.id as string) || 'default';
        const secret = (req.query.secret as string) || (AUTH_PROVIDER === 'legacy' ? undefined : 'no-secret');
        const response = await handleJsonRpcRequest(req.body, userId, secret as string);
        res.json(response);
    } catch (e) {
        logger.error('MCP HTTP endpoint error', { error: e });
        res.status(400).json({ jsonrpc: '2.0', error: { code: 'BAD_REQUEST', message: 'Invalid JSON-RPC payload' }, id: null });
    }
});

// WebSocket connection handler
wss.on('connection', (ws, req) => {
    if (!req.url) {
        ws.close(1002, 'Invalid URL');
        return;
    }
    const url = new URL(req.url, `ws://${req.headers.host}`);
    if (url.pathname !== '/v1/connect/plugin') {
        logger.warn(`WS connection rejected: invalid path ${url.pathname}`);
        ws.close(1008, 'Invalid path');
        return;
    }
    // In legacy mode, keep strict pairing of user_id + secret.
    // In other modes, allow a single logical user with optional id and no secret.
    const userId = url.searchParams.get('user_id') || 'default';
    let secret: string;
    if (AUTH_PROVIDER === 'legacy') {
        const s = url.searchParams.get('secret');
        if (!userId || !s) {
            logger.warn('WS connection rejected: missing user_id or secret');
            ws.close(1008, 'user_id and secret are required');
            return;
        }
        secret = s;
    } else {
        secret = 'no-secret';
    }

    registerPlugin(userId, secret, ws);

    ws.on('message', async (message: any) => {
        try {
            const request = JSON.parse(message.toString());
            const response = await handleJsonRpcRequest(request, userId, secret);
            ws.send(JSON.stringify(response));
        } catch (error) {
            logger.error('Failed to handle JSON-RPC message', { error });
            const payload = (error instanceof AppError)
                ? { code: error.code, message: error.message, details: error.details }
                : { code: 'INTERNAL', message: 'An unexpected error occurred' };
            ws.send(JSON.stringify({ jsonrpc: '2.0', error: payload, id: null }));
        }
    });
});

// JSON-RPC handler
async function handleJsonRpcRequest(request: any, userId: string, secret: string): Promise<any> {
    if (request.jsonrpc !== '2.0' || !request.method) {
        throw new AppError('BAD_REQUEST', 'Invalid JSON-RPC request format.');
    }

    const { method, params, id } = request;

    let result: any;
    let error: any;

    try {
        switch (method) {
            case 'tool_code/invoke':
                result = await handleToolInvoke(params, userId, secret);
                break;
            case 'resource/list':
                result = await handleResourceList(params, userId, secret);
                break;
            case 'template/list':
                result = await handleTemplateList(params, userId, secret);
                break;
            case 'tool/list':
                result = await handleToolList(params, userId, secret);
                break;
            default:
                throw new AppError('NOT_IMPLEMENTED', `Method not found: ${method}`);
        }
    } catch (e) {
        logger.error(`Error handling method ${method}`, { error: e });
        if (e instanceof AppError) {
            error = { code: e.code, message: e.message, details: e.details };
        } else {
            error = { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' };
        }
    }

    if (error) {
        return { jsonrpc: '2.0', error, id };
    } else {
        return { jsonrpc: '2.0', result, id };
    }
}

// JSON-RPC method implementations
async function handleToolInvoke(params: any, userId: string, secret: string): Promise<any> {
    // This logic is similar to the old router.invoke.ts
    // Need to validate userId and secret
    if (!isPluginConnected(userId)) {
        throw new AppError('OFFLINE', 'Plugin not connected for this user.');
    }
    if (AUTH_PROVIDER === 'legacy') {
        const storedSecret = getPluginSecret(userId);
        if (!storedSecret || storedSecret !== secret) {
            throw new AppError('FORBIDDEN', 'Invalid user ID or secret.');
        }
    }

    const { tool, params: toolParams } = params; // params will contain tool and its parameters

    const result = await sendToPlugin(userId, { id: nanoid(), tool, params: toolParams });

    if (result.ok) {
        return result.result;
    } else {
        throw new AppError(result.error.code, result.error.message, result.error.details);
    }
}

async function handleResourceList(params: any, userId: string, secret: string): Promise<any> {
    // TODO: Implement resource listing logic
    // This should return a list of resources (e.g., files)
    // For now, return a placeholder
    return [
        {
            id: 'file1',
            name: 'example.txt',
            type: 'file',
            path: '/path/to/example.txt',
        },
    ];
}

async function handleTemplateList(params: any, userId: string, secret: string): Promise<any> {
    // TODO: Implement template listing logic
    // For now, return a placeholder
    return [
        {
            id: 'template1',
            name: 'Basic Template',
            description: 'A basic template for new projects',
        },
    ];
}

async function handleToolList(params: any, userId: string, secret: string): Promise<any> {
    return getToolManifest();
}


// Error handling middleware
app.use((err: AppError | Error, req: Request, res: Response, next: NextFunction) => {
    if (err instanceof AppError) {
        const statusCode = errorToHttp[err.code] || 500;
        if (statusCode >= 500) {
            logger.error(err.message, { error: err, details: err.details });
        }
        res.status(statusCode).json({ ok: false, error: { code: err.code, message: err.message, details: err.details } });
    } else {
        logger.error('Unhandled error', { error: err });
        res.status(500).json({ ok: false, error: { code: 'INTERNAL', message: 'An unexpected error occurred' } });
    }
});

// Only listen when not in a test environment
if (process.env.NODE_ENV !== 'test' && !process.env.JEST_WORKER_ID) {
    server.listen(PORT, () => {
        logger.info(`Server listening on :${PORT}`);
    });
}

// Export the app and server for testing
export { app, server, wss };
