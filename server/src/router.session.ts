import { type Request, type Response, type NextFunction, Router } from 'express';
import crypto from 'crypto';
import { SERVER_SALT } from './config';
import { AppError } from './types';

const router = Router();

router.post('/session/init', (req: Request, res: Response, next: NextFunction) => {
    const { rawUserId } = req.body;
    if (!rawUserId) {
        return next(new AppError('BAD_REQUEST', 'rawUserId is required'));
    }
    const userId = crypto.createHash('sha256').update(SERVER_SALT + rawUserId).digest('hex');
    res.json({ ok: true, result: { userId } });
});

export default router;
