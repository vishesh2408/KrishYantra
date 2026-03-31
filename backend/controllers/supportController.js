import BugReport from '../models/BugReport.js';

// @desc    Create a bug report
// @route   POST /api/support/bugs
// @access  Private
export const createBugReport = async (req, res, next) => {
    try {
        req.body.userId = req.user.id;
        const bug = await BugReport.create(req.body);
        res.status(201).json({ success: true, data: bug });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Get all bug reports (Admin) or My bugs (User)
// @route   GET /api/support/bugs
// @access  Private
export const getBugReports = async (req, res, next) => {
    try {
        let query;
        if (req.user.role === 'admin') {
            query = BugReport.find().populate('userId', 'name email').sort({ createdAt: -1 });
        } else {
            query = BugReport.find({ userId: req.user.id }).sort({ createdAt: -1 });
        }

        const bugs = await query;
        res.status(200).json({ success: true, count: bugs.length, data: bugs });
    } catch (err) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

// @desc    Update bug report status/response (Admin)
// @route   PUT /api/support/bugs/:id
// @access  Private/Admin
export const updateBugReportStatus = async (req, res, next) => {
    try {
        let bug = await BugReport.findById(req.params.id);

        if (!bug) {
            return res.status(404).json({ success: false, error: 'Bug report not found' });
        }

        bug = await BugReport.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        res.status(200).json({ success: true, data: bug });
    } catch (err) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};
