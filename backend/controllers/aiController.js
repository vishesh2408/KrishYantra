import * as aiService from '../services/aiService.js';
import fs from 'fs';
import FertilizerRecord from '../models/FertilizerRecord.js';
import DiseaseRecord from '../models/DiseaseRecord.js';
import DiseaseCure from '../models/DiseaseCure.js';
import SoilRecord from '../models/SoilRecord.js';
import YieldRecord from '../models/YieldRecord.js';

// @desc    Get Crop Recommendation
// @route   POST /api/ai/crop-recommendation
// @access  Private
export const getCropRecommendation = async (req, res, next) => {
    try {
        const result = await aiService.predictCrop(req.body);
        
        // Save logic
        if (req.user && result.prediction) {
             const { N, P, K, temperature, humidity, ph, rainfall } = req.body;
             
             await SoilRecord.create({
                 userId: req.user._id,
                 nitrogen: N,
                 phosphorus: P,
                 potassium: K,
                 temperature,
                 humidity,
                 ph,
                 rainfall,
                 cropRecommended: result.prediction,
                 plotId: req.body.plotId
             });
        }

        res.status(200).json({ success: true, data: result });
    } catch (error) {
        console.error("Crop Recommendation Error:", error.response?.data || error.message);
        res.status(error.response?.status || 500).json({ 
            success: false, 
            error: error.response?.data?.error || error.message 
        });
    }
};

// @desc    Get Fertilizer Recommendation
// @route   POST /api/ai/fertilizer-recommendation
// @access  Private
export const getFertilizerRecommendation = async (req, res, next) => {
    try {
        const result = await aiService.predictFertilizer(req.body);
        
        // Save to History
        if (req.user) {
            await FertilizerRecord.create({
                userId: req.user._id,
                nitrogen: req.body.N || req.body.nitrogen,
                phosphorus: req.body.P || req.body.phosphorus,
                potassium: req.body.K || req.body.potassium,
                temperature: req.body.temperature,
                humidity: req.body.humidity,
                moisture: req.body.moisture || req.body.rainfall || 0, // Fallback to rainfall or 0
                soilType: req.body.soilType || 'General', // Default if missing
                cropType: req.body.label || req.body.cropType,
                fertilizerRecommended: result.fertilizer_name,
                plotId: req.body.plotId
            });
        }

        res.status(200).json({ success: true, data: result });
    } catch (error) {
        console.error("Fertilizer Recommendation Error:", error.response?.data || error.message);
        res.status(error.response?.status || 500).json({ 
            success: false, 
            error: error.response?.data?.error || error.message 
        });
    }
};

// @desc    Get Yield Prediction
// @route   POST /api/ai/yield-prediction
// @access  Private
export const getYieldPrediction = async (req, res, next) => {
    try {
        const result = await aiService.predictYield(req.body);
        
        // Save logic
        if (req.user && result.predicted_production) {
            const { State_Name, District_Name, Crop_Year, Season, Crop, Area } = req.body;

            await YieldRecord.create({
                userId: req.user._id,
                state: State_Name,
                district: District_Name,
                year: Crop_Year,
                season: Season,
                crop: Crop,
                area: Area,
                predictedYield: result.predicted_production,
                plotId: req.body.plotId
            });
        }

        res.status(200).json({ success: true, data: result });
    } catch (error) {
        console.error("Yield Prediction Error:", error.response?.data || error.message);
        res.status(error.response?.status || 500).json({ 
            success: false, 
            error: error.response?.data?.error || error.message 
        });
    }
};

// @desc    Get Yield Options (Locations)
// @route   GET /api/ai/yield-options
// @access  Private
export const getYieldOptions = async (req, res, next) => {
    try {
        const result = await aiService.getYieldOptions();
        res.status(200).json({ success: true, data: result });
    } catch (error) {
        console.error("Yield Options Error:", error.response?.data || error.message);
        res.status(error.response?.status || 503).json({ 
            success: false, 
            error: error.response?.data?.error || "AI Service is currently unavailable" 
        });
    }
};

// @desc    Detect Plant Disease
// @route   POST /api/ai/disease-detection
// @access  Private
export const detectDisease = async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, error: 'Please upload an image' });
        }
        
        const result = await aiService.detectDisease(req.file.path);
        
        // Dynamic Lookup from Database for Description/Treatment
        const dbCure = await DiseaseCure.findOne({ diseaseName: result.disease });
        if (dbCure) {
            result.description = dbCure.treatment;
            result.displayName = dbCure.displayName;
        }

        // Save to History
        if (req.user) {
            await DiseaseRecord.create({
                userId: req.user._id,
                diseaseName: result.disease,
                confidence: result.confidence,
                description: result.description,
                imagePath: req.file.path.replace(/\\/g, '/'),
                plotId: req.body.plotId
            });
        }
        
        // Cleanup uploaded file
        // fs.unlink(req.file.path, (err) => {
        //     if (err) console.error("Error deleting temp file:", err);
        // });

        res.status(200).json({ success: true, data: result });
    } catch (error) {
        // Cleanup if error
        if (req.file) fs.unlink(req.file.path, () => {});
        console.error("Disease Detection Error:", error.response?.data || error.message);
        res.status(error.response?.status || 500).json({ 
            success: false, 
            error: error.response?.data?.error || error.message 
        });
    }
};

// @desc    Get Fertilizer History
// @route   GET /api/ai/fertilizer-history
// @access  Private
export const getFertilizerHistory = async (req, res, next) => {
    try {
        const history = await FertilizerRecord.find({ userId: req.user._id }).sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: history });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
};

// @desc    Get Disease History
// @route   GET /api/ai/disease-history
// @access  Private
export const getDiseaseHistory = async (req, res, next) => {
    try {
        const history = await DiseaseRecord.find({ userId: req.user._id }).sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: history });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
};

// @desc    Get Price Prediction
// @route   POST /api/ai/price-prediction
// @access  Private
export const getPricePrediction = async (req, res, next) => {
    try {
        const result = await aiService.predictPrice(req.body);
        res.status(200).json({ success: true, data: result });
    } catch (error) {
        console.error("Price Prediction Error:", error.response?.data || error.message);
        res.status(error.response?.status || 500).json({ 
            success: false, 
            error: error.response?.data?.error || error.message 
        });
    }
};
