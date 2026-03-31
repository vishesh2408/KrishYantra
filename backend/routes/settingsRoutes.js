import express from 'express';
import { getSettings, updateSettings, resetSettings } from '../controllers/settingsController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// All settings routes require authentication
router.use(protect);

router.route('/')
    .get(getSettings)       // GET /api/settings
    .put(updateSettings)    // PUT /api/settings
    .delete(resetSettings); // DELETE /api/settings

export default router;
