import express from 'express';
import { getMarketPrices, getMarketTrends, getMarketNews } from '../controllers/marketController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/prices', getMarketPrices);
router.get('/trends', getMarketTrends);
router.get('/news', getMarketNews);

export default router;
