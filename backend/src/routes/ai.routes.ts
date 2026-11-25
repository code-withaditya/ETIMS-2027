import { Router } from 'express';
import { AiController } from '../controllers/ai.controller';

const router = Router();

router.post('/chat', AiController.chat);
router.get('/chunks', AiController.getChunks);

export default router;
