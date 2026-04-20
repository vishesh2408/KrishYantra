import AccountDeletionRequest from '../models/AccountDeletionRequest.js';
import User from '../models/User.js';

// @desc    Submit an account deletion request
// @route   POST /api/legal/delete-request
// @access  Private
export const submitDeletionRequest = async (req, res) => {
    try {
        const { email, reason } = req.body;
        
        // Find user to verify
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        // Check if a request already exists
        const existingRequest = await AccountDeletionRequest.findOne({ userId: req.user.id, status: 'pending' });
        if (existingRequest) {
            return res.status(400).json({ success: false, message: 'A deletion request is already pending for this account.' });
        }

        const deletionRequest = await AccountDeletionRequest.create({
            userId: req.user.id,
            email: email || user.email,
            reason: reason || 'No reason provided'
        });

        res.status(201).json({
            success: true,
            message: 'Account deletion request submitted successfully.',
            data: deletionRequest
        });
    } catch (err) {
        console.error('Error submitting deletion request:', err);
        res.status(500).json({ success: false, message: 'Internal Server Error' });
    }
};

// @desc    Get all deletion requests (Admin only)
// @route   GET /api/admin/deletion-requests
// @access  Private/Admin
export const getDeletionRequests = async (req, res) => {
    try {
        const requests = await AccountDeletionRequest.find()
            .populate('userId', 'name email role')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            data: requests
        });
    } catch (err) {
        console.error('Error fetching deletion requests:', err);
        res.status(500).json({ success: false, message: 'Internal Server Error' });
    }
};

// @desc    Update deletion request status (Admin only)
// @route   PUT /api/admin/deletion-requests/:id
// @access  Private/Admin
export const updateDeletionRequestStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const request = await AccountDeletionRequest.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true, runValidators: true }
        );

        if (!request) {
            return res.status(404).json({ success: false, message: 'Request not found' });
        }

        res.status(200).json({
            success: true,
            data: request
        });
    } catch (err) {
        console.error('Error updating deletion request:', err);
        res.status(500).json({ success: false, message: 'Internal Server Error' });
    }
};
