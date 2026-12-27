import { Router } from 'express';
import { connect, disconnect } from '../controller/connection.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';

const router = Router();
router.post('/:userId', authMiddleware, connect);
router.delete('/:userId', authMiddleware, disconnect);

export default router;
