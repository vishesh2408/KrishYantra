import express from 'express';
import { getLegalContent, updateLegalContent, getAllLegalTypes } from '../controllers/legalController.js';
import { submitDeletionRequest } from '../controllers/deletionController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getAllLegalTypes);
router.get('/:type', getLegalContent);

// Account deletion request (User)
router.post('/delete-request', protect, submitDeletionRequest);

// Admin only routes for managing content
router.post('/', protect, authorize('admin'), updateLegalContent);

export default router;
