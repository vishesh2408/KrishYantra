import express from 'express';
import { 
    getCropRecommendation, 
    getFertilizerRecommendation, 
    getYieldPrediction, 
    getYieldOptions,
    detectDisease,
    getDiseaseHistory,
    getFertilizerHistory,
    getPricePrediction
} from '../controllers/aiController.js';
import { protect } from '../middleware/authMiddleware.js';
import multer from 'multer';

const router = express.Router();

// Configure multer for storage with extension preservation
const storage = multer.diskStorage({
    destination: 'uploads/',
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${file.originalname}`);
    }
});
const upload = multer({ storage });

router.post('/crop-recommendation', protect, getCropRecommendation);
router.post('/fertilizer-recommendation', protect, getFertilizerRecommendation);
router.post('/yield-prediction', protect, getYieldPrediction);
router.get('/yield-options', getYieldOptions);
router.post('/disease-detection', protect, upload.single('image'), detectDisease);
router.post('/price-prediction', protect, getPricePrediction);

router.get('/disease-history', protect, getDiseaseHistory);
router.get('/fertilizer-history', protect, getFertilizerHistory);

export default router;
