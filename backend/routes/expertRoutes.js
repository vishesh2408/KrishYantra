import express from 'express';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { getPendingReviews, submitReview, getExpertStats } from '../controllers/expertController.js';

const router = express.Router();

router.use(protect);
router.use(authorize('agronomist', 'admin')); // Agronomists and Admins can access

router.get('/pending', getPendingReviews);
router.get('/stats', getExpertStats);
router.post('/submit', submitReview);

export default router;
