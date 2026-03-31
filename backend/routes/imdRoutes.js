import express from 'express';
import { 
    getCityWeather, 
    getDistrictNowcast, 
    getDistrictWarnings, 
    getDistrictRainfall, 
    getStateRainfall,
    getAWSData
} from '../controllers/imdController.js';

const router = express.Router();

router.get('/city-weather', getCityWeather);
router.get('/nowcast', getDistrictNowcast);
router.get('/warnings', getDistrictWarnings);
router.get('/rainfall', getDistrictRainfall);
router.get('/state-rainfall', getStateRainfall);
router.get('/aws', getAWSData);

export default router;
