import YieldRecord from '../models/YieldRecord.js';
import * as aiService from '../services/aiService.js';

// @desc    Get all yield records for a user
// @route   GET /api/yield
// @access  Private
export const getYieldRecords = async (req, res) => {
    try {
        const records = await YieldRecord.find({ userId: req.user._id }).sort({ createdAt: -1 });
        res.status(200).json({ success: true, count: records.length, data: records });
    } catch (err) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

// @desc    Predict Yield
// @route   POST /api/yield/predict
// @access  Private
export const predictYield = async (req, res) => {
    try {
        const { cropType, area, rainfall, temperature, pesticides } = req.body;

        let predictedYield;

        try {
            const aiResponse = await aiService.predictYield({
                crop: cropType,
                area,
                rainfall,
                temperature,
                pesticides
            });
            
            if (aiResponse && aiResponse.yield) {
                predictedYield = aiResponse.yield;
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

        const record = await YieldRecord.create({
            userId: req.user._id,
            state: req.body.state || 'General',
            district: req.body.district || 'General',
            year: req.body.year || new Date().getFullYear(),
            season: req.body.season || 'Whole Year',
            crop: req.body.cropType || req.body.crop,
            area: req.body.area,
            rainfall: req.body.rainfall,
            temperature: req.body.temperature,
            pesticides: req.body.pesticides,
            predictedYield,
            plotId: req.body.plotId
        });

        res.status(201).json({
            success: true,
            data: record,
            predictedYield
        });
    } catch (err) {
        console.error("Yield Predict Error:", err);
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};
