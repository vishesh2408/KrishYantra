import express from 'express';
import { getWeather, getDetailedWeather } from '../controllers/weatherController.js';

const router = express.Router();

// Simple weather (existing compatibility for WeatherWidget)
router.get('/', getWeather);

// Detailed weather (new WeatherAPI.com data for WeatherDashboard)
router.get('/detailed', getDetailedWeather);

export default router;
