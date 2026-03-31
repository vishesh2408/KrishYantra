import SoilRecord from '../models/SoilRecord.js';
import * as aiService from '../services/aiService.js';

// @desc    Get all soil records for a user
// @route   GET /api/soil
// @access  Private
export const getSoilRecords = async (req, res) => {
    try {
        const records = await SoilRecord.find({ userId: req.user._id }).sort({ createdAt: -1 });
        res.status(200).json({ success: true, count: records.length, data: records });
    } catch (err) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

// @desc    Add a new soil record & Get Recommendation
// @route   POST /api/soil/recommend
// @access  Private
// @desc    Add a new soil record & Get Recommendation
// @route   POST /api/soil/recommend
// @access  Private
export const addSoilRecord = async (req, res) => {
    try {
        const { temperature, humidity, ph, rainfall } = req.body;
        const N = req.body.N || req.body.nitrogen;
        const P = req.body.P || req.body.phosphorus;
        const K = req.body.K || req.body.potassium;
        
        let recommendedCrop;

        try {
            const aiResponse = await aiService.predictCrop({
                N, P, K, temperature, humidity, ph, rainfall
            });
            
            if (aiResponse && aiResponse.prediction) {
                recommendedCrop = aiResponse.prediction;
            } else {
                throw new Error("Invalid response from AI Service");
            }
        } catch (aiError) {
            console.error("AI Service Error:", aiError.message);
            return res.status(502).json({ 
                success: false, 
                error: 'AI Model Service is unavailable. Please try again later.' 
            });
        }

        const record = await SoilRecord.create({
            userId: req.user._id,
            nitrogen: N,
            phosphorus: P,
            potassium: K,
            ph,
            temperature,
            humidity,
            rainfall,
            cropRecommended: recommendedCrop,
            plotId: req.body.plotId
        });

        res.status(201).json({
            success: true,
            data: record,
            recommendation: recommendedCrop
        });
    } catch (err) {
        console.error("Add Soil Record Error:", err);
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};
