import express from 'express';
import { createBugReport, getBugReports, updateBugReportStatus } from '../controllers/supportController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// Protect all routes
router.use(protect);

router
    .route('/bugs')
    .post(createBugReport)
    .get(getBugReports);

router
    .route('/bugs/:id')
    .put(authorize('admin'), updateBugReportStatus);

export default router;
