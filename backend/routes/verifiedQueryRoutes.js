import express from 'express';
import { getQueries, createQuery, updateQuery, deleteQuery } from '../controllers/verifiedQueryController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
    .get(getQueries)
    .post(protect, authorize('admin', 'agronomist'), createQuery);

router.route('/:id')
    .put(protect, authorize('admin', 'agronomist'), updateQuery)
    .delete(protect, authorize('admin', 'agronomist'), deleteQuery);

export default router;
