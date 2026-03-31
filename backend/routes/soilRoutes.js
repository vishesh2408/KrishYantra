import express from 'express';
import { getSoilRecords, addSoilRecord } from '../controllers/soilController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
    .get(protect, getSoilRecords);

router.route('/recommend')
    .post(protect, addSoilRecord);

export default router;
