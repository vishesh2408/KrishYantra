import express from 'express';
import {
  getPlots,
  getPlot,
  createPlot,
  updatePlot,
  deletePlot
} from '../controllers/plotController.js';

import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Apply protection to all routes
router.use(protect);

router
  .route('/')
  .get(getPlots)
  .post(createPlot);

router
  .route('/:id')
  .get(getPlot)
  .put(updatePlot)
  .delete(deletePlot);

export default router;
