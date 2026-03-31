import VerifiedQuery from '../models/VerifiedQuery.js';

// @desc    Get all verified queries
// @route   GET /api/verified-queries
// @access  Public (or Admin only depending on use case. For chatbot suggestions, it's Public)
export const getQueries = async (req, res, next) => {
    try {
        const queries = await VerifiedQuery.find({ isActive: true }).sort({ trendScore: -1 });
        res.status(200).json({ success: true, count: queries.length, data: queries });
    } catch (err) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

// @desc    Create verified query
// @route   POST /api/verified-queries
// @access  Private/Admin
export const createQuery = async (req, res, next) => {
    try {
        req.body.createdBy = req.user.id;
        const query = await VerifiedQuery.create(req.body);
        res.status(201).json({ success: true, data: query });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Update verified query
// @route   PUT /api/verified-queries/:id
// @access  Private/Admin
export const updateQuery = async (req, res, next) => {
    try {
        const query = await VerifiedQuery.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        if (!query) {
            return res.status(404).json({ success: false, error: 'Query not found' });
        }

        res.status(200).json({ success: true, data: query });
    } catch (err) {
        res.status(400).json({ success: false, error: 'Server Error' });
    }
};

// @desc    Delete verified query
// @route   DELETE /api/verified-queries/:id
// @access  Private/Admin
export const deleteQuery = async (req, res, next) => {
    try {
        const query = await VerifiedQuery.findByIdAndDelete(req.params.id);

        if (!query) {
            return res.status(404).json({ success: false, error: 'Query not found' });
        }

        res.status(200).json({ success: true, data: {} });
    } catch (err) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};
