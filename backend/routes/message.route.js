import { Router } from 'express';
import {
  getConversations, getMessages, getUnreadCount, markMessagesRead, sendMessage,
} from '../controller/message.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';

const router = Router();
router.use(authMiddleware);
router.get('/', getConversations);
router.get('/unread', getUnreadCount);
router.get('/:userId', getMessages);
router.post('/:userId', sendMessage);
router.put('/:userId/read', markMessagesRead);

export default router;
