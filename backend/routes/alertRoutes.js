import express from 'express';
import { 
  getAlerts, 
  getAllAlerts, 
  createAlert, 
  updateAlert, 
  deleteAlert 
} from '../controllers/alertController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getAlerts); // Public endpoint to get active alerts

// Admin only routes
router.get('/admin', protect, authorize('admin'), getAllAlerts);
router.post('/', protect, authorize('admin'), createAlert);
router.put('/:id', protect, authorize('admin'), updateAlert);
router.delete('/:id', protect, authorize('admin'), deleteAlert);

export default router;
