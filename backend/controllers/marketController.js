import * as marketService from '../services/marketService.js';

// @desc    Get current market prices
// @route   GET /api/market/prices
// @access  Private
export const getMarketPrices = async (req, res) => {
    try {
        const { state, district, market, commodity } = req.query;
        const prices = await marketService.getMarketPrices(state, district, market, commodity);
        res.status(200).json({ success: true, count: prices.length, data: prices });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Get market trends for a commodity
// @route   GET /api/market/trends
// @access  Private
export const getMarketTrends = async (req, res) => {
    try {
        const { commodity } = req.query;
        if (!commodity) {
            return res.status(400).json({ success: false, error: "Commodity is required" });
        }
        const trends = await marketService.getMarketTrends(commodity);
        res.status(200).json({ success: true, data: trends });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Get agricultural news
// @route   GET /api/market/news
// @access  Private
export const getMarketNews = async (req, res) => {
    try {
        const news = await marketService.getMarketNews();
        res.status(200).json({ success: true, count: news.length, data: news });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};
