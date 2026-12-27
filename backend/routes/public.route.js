import { Router } from 'express';
import { getLanding } from '../controller/public.controller.js';

const router = Router();
router.get('/landing', getLanding);

export default router;
