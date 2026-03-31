import express from 'express';
import { getYieldRecords, predictYield } from '../controllers/yieldController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
    .get(protect, getYieldRecords);

router.route('/predict')
    .post(protect, predictYield);

export default router;
