import FarmerQuery from '../models/FarmerQuery.js';

// @desc    Post a query (Farmer)
// @route   POST /api/queries
// @access  Private/Farmer
export const createQuery = async (req, res, next) => {
    try {
        req.body.farmerId = req.user.id;
        
        // Check query limit
        const queryCount = await FarmerQuery.countDocuments({ farmerId: req.user.id });
        if (queryCount >= 5) {
            return res.status(403).json({ 
                success: false, 
                error: 'Query limit reached. You can only ask 5 questions per account. Premium features coming soon!' 
            });
        }

        const query = await FarmerQuery.create(req.body);
        res.status(201).json({ success: true, data: query });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Get my queries (Farmer)
// @route   GET /api/queries/my
// @access  Private/Farmer
export const getMyQueries = async (req, res, next) => {
    try {
        const queries = await FarmerQuery.find({ farmerId: req.user.id }).sort({ createdAt: -1 });
        res.status(200).json({ success: true, count: queries.length, data: queries });
    } catch (err) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

// @desc    Get pending queries (Agronomist)
// @route   GET /api/queries/pending
// @access  Private/Agronomist
export const getPendingQueries = async (req, res, next) => {
    try {
        // Fetch all queries (or filter by domain if needed later)
        const queries = await FarmerQuery.find({ status: 'pending' })
            .populate('farmerId', 'name email')
            .sort({ createdAt: 1 });
        
        res.status(200).json({ success: true, count: queries.length, data: queries });
    } catch (err) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

// @desc    Answer a query (Agronomist)
// @route   PUT /api/queries/:id/answer
// @access  Private/Agronomist
export const answerQuery = async (req, res, next) => {
    try {
        let query = await FarmerQuery.findById(req.params.id);

        if (!query) {
            return res.status(404).json({ success: false, error: 'Query not found' });
        }

        query.answer = req.body.answer;
        query.agronomistId = req.user.id;
        query.status = 'answered';
        query.answeredAt = Date.now();

        await query.save();

        res.status(200).json({ success: true, data: query });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

// @desc    Get answered queries (Agronomist)
// @route   GET /api/queries/answered
// @access  Private/Agronomist
export const getAnsweredQueries = async (req, res, next) => {
    try {
        const queries = await FarmerQuery.find({ status: 'answered', agronomistId: req.user.id })
            .populate('farmerId', 'name email')
            .sort({ answeredAt: -1, createdAt: -1 });
        
        res.status(200).json({ success: true, count: queries.length, data: queries });
    } catch (err) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

// @desc    Delete an answer (Agronomist)
// @route   DELETE /api/queries/:id/answer
// @access  Private/Agronomist
export const deleteAnswer = async (req, res, next) => {
    try {
        let query = await FarmerQuery.findById(req.params.id);

        if (!query) {
            return res.status(404).json({ success: false, error: 'Query not found' });
        }
        
        // Ensure the current agronomist is the owner of the answer
        if (query.agronomistId && query.agronomistId.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ success: false, error: 'Not authorized to delete this answer' });
        }

        query.answer = undefined;
        query.agronomistId = undefined;
        query.status = 'pending';
        query.answeredAt = undefined;

        await query.save();

        res.status(200).json({ success: true, data: query });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};
