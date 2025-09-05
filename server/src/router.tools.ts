import { Router } from 'express';
import { getToolManifest } from './manifest';

const router = Router();

router.get('/tools', (req, res) => {
    res.json(getToolManifest());
});

export default router;
