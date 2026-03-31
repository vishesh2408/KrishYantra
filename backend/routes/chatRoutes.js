import express from 'express';
import { chat, getSuggestions } from '../controllers/chatbotController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, chat); // POST /api/chat
router.get('/suggestions', protect, getSuggestions); // GET /api/chat/suggestions

export default router;
