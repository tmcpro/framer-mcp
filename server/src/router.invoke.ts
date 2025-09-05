import { type Request, type Response, type NextFunction, Router } from 'express';
import { z } from 'zod';
import { nanoid } from 'nanoid';
import { toolSchemas } from '@shared/schemas';
import { ToolName } from '@shared/tools';
import { AppError } from './types';
import { getPluginSecret, isPluginConnected, sendToPlugin } from './ws.hub';
import { logger } from './log';
import { QUEUE_MAX, IDEMPOTENCY_TTL_MS, AUTH_PROVIDER, MAX_IDEMPOTENCY_ENTRIES } from './config';

const router = Router();

interface AuthenticatedRequest extends Request {
    userId: string;
}

// In-memory stores for this MVP
const idempotencyCache = new Map<string, { status: number, payload: any, timestamp: number }>();
const userQueues = new Map<string, { queue: any[], inFlight: boolean }>();

async function processQueue(userId: string) {
    const userState = userQueues.get(userId);
    if (!userState || userState.inFlight || userState.queue.length === 0) {
        return;
    }

    userState.inFlight = true;
    const { res, next, tool, params, invokeId, requestLog, cacheKey } = userState.queue.shift();

    try {
        const result = await sendToPlugin(userId, { id: invokeId, tool, params });
        
        const responsePayload = result.ok ? { ok: true, result: result.result } : { ok: false, error: result.error };
        let statusCode = 200;
        
        if (!result.ok) {
            // Map plugin error codes to HTTP status codes
            const errorCodeMap: Record<string, number> = {
                'BAD_REQUEST': 400,
                'NOT_FOUND': 404,
                'FORBIDDEN': 403,
                'NOT_IMPLEMENTED': 501,
                'TIMEOUT': 504,
                'OFFLINE': 503,
                'INTERNAL': 500,
            };
            statusCode = errorCodeMap[result.error.code] || 500;
        }

        if (cacheKey) {
            // Evict oldest entry if we exceed the cap
            if (idempotencyCache.size >= MAX_IDEMPOTENCY_ENTRIES) {
                const oldestKey = idempotencyCache.keys().next().value as string | undefined;
                if (oldestKey) idempotencyCache.delete(oldestKey);
            }
            idempotencyCache.set(cacheKey, { status: statusCode, payload: responsePayload, timestamp: Date.now() });
        }
        
        logger.request({ message: 'invoke', ...requestLog, outcome: result.ok ? 'SUCCESS' : result.error.code, durationMs: result.meta?.duration_ms });
        res.status(statusCode).json(responsePayload);

    } catch (error) {
        logger.request({ message: 'invoke', ...requestLog, outcome: 'INTERNAL_ERROR' });
        next(new AppError('INTERNAL', 'An internal server error occurred.'));
    } finally {
        userState.inFlight = false;
        processQueue(userId);
        // Clean up empty queues to avoid unbounded growth
        const s = userQueues.get(userId);
        if (s && !s.inFlight && s.queue.length === 0) {
            userQueues.delete(userId);
        }
    }
}

const authenticate = (req: Request, res: Response, next: NextFunction) => {
    // Legacy mode: maintain exact behavior
    if (AUTH_PROVIDER === 'legacy') {
        const userId = req.query.id as string;
        const secret = req.query.secret as string;

        if (!userId || !secret) {
            return next(new AppError('UNAUTHORIZED', 'User ID and secret are required.'));
        }

        if (!isPluginConnected(userId)) {
            return next(new AppError('OFFLINE', 'Plugin not connected for this user.'));
        }

        const storedSecret = getPluginSecret(userId);
        if (!storedSecret || storedSecret !== secret) {
            return next(new AppError('FORBIDDEN', 'Invalid user ID or secret.'));
        }

        (req as AuthenticatedRequest).userId = userId;
        return next();
    }

    // Non-legacy modes (none, cf-access): drop custom auth and use a single logical user
    const userId = (req.query.id as string) || 'default';
    if (!isPluginConnected(userId)) {
        return next(new AppError('OFFLINE', 'Plugin not connected for this user.'));
    }

    (req as AuthenticatedRequest).userId = userId;
    return next();
};

const invokeBodySchema = z.object({
    tool: z.custom<ToolName>(val => Object.keys(toolSchemas).includes(val as string)),
    params: z.any(),
});

router.post('/invoke', authenticate, async (req: Request, res: Response, next: NextFunction) => {
    const userId = (req as AuthenticatedRequest).userId;
    const idempotencyKey = req.header('Idempotency-Key');
    const cacheKey = idempotencyKey ? `${userId}:${idempotencyKey}` : null;

    const cached = idempotencyCache.get(cacheKey || '');
    if (cacheKey && cached) {
        if (Date.now() - cached.timestamp < IDEMPOTENCY_TTL_MS) {
            logger.info('Returning cached idempotent response', { userId, key: idempotencyKey });
            return res.status(cached.status).json(cached.payload);
        } else {
            idempotencyCache.delete(cacheKey);
        }
    }

    const bodyParseResult = invokeBodySchema.safeParse(req.body);
    if (!bodyParseResult.success) {
        return next(new AppError('BAD_REQUEST', 'Invalid request body.', bodyParseResult.error.format()));
    }
    const { tool, params } = bodyParseResult.data;

    const paramSchema = (toolSchemas as any)[tool];
    const paramParseResult = paramSchema.safeParse(params);
    if (!paramParseResult.success) {
        return next(new AppError('BAD_REQUEST', `Invalid params for tool '${tool}'`, paramParseResult.error.format()));
    }

    const userState = userQueues.get(userId) || { queue: [], inFlight: false };
    if (!userQueues.has(userId)) {
        userQueues.set(userId, userState);
    }

    if (userState.queue.length >= QUEUE_MAX) {
        return next(new AppError('QUEUE_FULL', 'User request queue is full.'));
    }

    const invokeId = nanoid();
    const requestLog = {
        ts: new Date().toISOString(),
        user: userId,
        tool,
        id: invokeId,
        queueDepth: userState.queue.length,
    };

    userState.queue.push({ res, next, tool, params: paramParseResult.data, invokeId, requestLog, cacheKey });

    processQueue(userId);
});

setInterval(() => {
    const now = Date.now();
    for (const [key, value] of idempotencyCache.entries()) {
        if (now - value.timestamp > IDEMPOTENCY_TTL_MS) {
            idempotencyCache.delete(key);
        }
    }
}, IDEMPOTENCY_TTL_MS / 2);

export default router;
