import LegalContent from '../models/LegalContent.js';

// @desc    Get legal content by type
// @route   GET /api/legal/:type
// @access  Public
export const getLegalContent = async (req, res) => {
    try {
        const { type } = req.params;
        const language = req.query.lang || 'en';
        
        const content = await LegalContent.findOne({ type, language });
        
        if (!content) {
            return res.status(404).json({ success: false, error: 'Content not found' });
        }

        res.status(200).json({ success: true, data: content });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Update or Create legal content (Admin only)
// @route   POST /api/legal
// @access  Private/Admin
export const updateLegalContent = async (req, res) => {
    try {
        const { type, title, content, version, language = 'en' } = req.body;
        
        let legal = await LegalContent.findOne({ type, language });
        
        if (legal) {
            legal.title = title;
            legal.content = content;
            legal.version = version || legal.version;
            await legal.save();
        } else {
            legal = await LegalContent.create({ type, language, title, content, version });
        }

        res.status(200).json({ success: true, data: legal });
    } catch (err) {
        console.error('Legal Update Error:', err.message, err);
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Get all active types
// @route   GET /api/legal
// @access  Public
export const getAllLegalTypes = async (req, res) => {
    try {
        const contents = await LegalContent.find().select('type title version updatedAt');
        res.status(200).json({ success: true, data: contents });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};
