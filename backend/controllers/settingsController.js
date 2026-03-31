import User from '../models/User.js';

// @desc    Get user preferences
// @route   GET /api/settings
// @access  Private
export const getSettings = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('preferences');

        if (!user) {
            return res.status(404).json({ success: false, error: 'User not found' });
        }

        res.status(200).json({
            success: true,
            data: user.preferences || {}
        });
    } catch (err) {
        console.error('Get Settings Error:', err);
        res.status(500).json({ success: false, error: 'Server error' });
    }
};

// @desc    Update user preferences
// @route   PUT /api/settings
// @access  Private
export const updateSettings = async (req, res) => {
    try {
        const allowedFields = [
            'theme', 'temperatureUnit', 'language',
            'defaultLocation', 'autoDetectLocation',
            'twoFactorEnabled', 'loginNotifications', 'sessionTimeout',
            'weatherAlerts', 'marketUpdates', 'cropReminders', 'pushNotifications'
        ];

        // Build update object with only allowed fields
        const updates = {};
        for (const key of allowedFields) {
            if (req.body[key] !== undefined) {
                updates[`preferences.${key}`] = req.body[key];
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({ success: false, error: 'No valid settings provided' });
        }

        const user = await User.findByIdAndUpdate(
            req.user.id,
            { $set: updates },
            { new: true, runValidators: true }
        ).select('preferences');

        res.status(200).json({
            success: true,
            data: user.preferences
        });
    } catch (err) {
        console.error('Update Settings Error:', err);
        res.status(500).json({ success: false, error: 'Server error' });
    }
};

// @desc    Reset user preferences to defaults
// @route   DELETE /api/settings
// @access  Private
export const resetSettings = async (req, res) => {
    try {
        const user = await User.findByIdAndUpdate(
            req.user.id,
            { $unset: { preferences: 1 } },
            { new: true }
        );

        // Re-fetch to get defaults
        const updated = await User.findById(req.user.id).select('preferences');

        res.status(200).json({
            success: true,
            data: updated.preferences,
            message: 'Settings reset to defaults'
        });
    } catch (err) {
        console.error('Reset Settings Error:', err);
        res.status(500).json({ success: false, error: 'Server error' });
    }
};
