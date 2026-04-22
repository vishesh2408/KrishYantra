import express from 'express';
import { createQuery, getMyQueries, getPendingQueries, answerQuery, getAnsweredQueries, deleteAnswer } from '../controllers/farmerQueryController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/', authorize('farmer', 'admin'), createQuery);
router.get('/my', authorize('farmer', 'admin'), getMyQueries);
router.get('/pending', authorize('agronomist', 'admin'), getPendingQueries);
router.get('/answered', authorize('agronomist', 'admin'), getAnsweredQueries);
router.put('/:id/answer', authorize('agronomist', 'admin'), answerQuery);
router.delete('/:id/answer', authorize('agronomist', 'admin'), deleteAnswer);

export default router;
