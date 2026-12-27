import { Router } from 'express';
import { getNotifications, markAllRead, markRead } from '../controller/notification.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';

const router = Router();
router.get('/', authMiddleware, getNotifications);
router.put('/read', authMiddleware, markAllRead);
router.put('/:id/read', authMiddleware, markRead);

export default router;
