import express from 'express';
import { 
    getUsers, updateUserRole, deleteUser, getSystemStats, getSettings, updateSettings,
    getDiseaseCures, createOrUpdateDiseaseCure, deleteDiseaseCure
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// Protect all routes
router.use(protect);
router.use(authorize('admin'));

router
    .route('/users')
    .get(getUsers);

router
    .route('/users/:id')
    .put(updateUserRole)
    .delete(deleteUser);

router.get('/stats', getSystemStats);
router.route('/settings').get(getSettings).put(updateSettings);

// Disease Cure Management
router.route('/disease-cures').get(getDiseaseCures).post(createOrUpdateDiseaseCure);
router.delete('/disease-cures/:id', deleteDiseaseCure);

export default router;
