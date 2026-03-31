import User from '../models/User.js';
import SystemSetting from '../models/SystemSetting.js';
import DiseaseCure from '../models/DiseaseCure.js';

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
export const getUsers = async (req, res, next) => {
    try {
        const users = await User.find().sort({ createdAt: -1 });
        res.status(200).json({ success: true, count: users.length, data: users });
    } catch (err) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

// @desc    Update user role
// @route   PUT /api/admin/users/:id
// @access  Private/Admin
export const updateUserRole = async (req, res, next) => {
    try {
        const user = await User.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        if (!user) {
            return res.status(404).json({ success: false, error: 'User not found' });
        }

        res.status(200).json({ success: true, data: user });
    } catch (err) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
export const deleteUser = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ success: false, error: 'User not found' });
        }

        await User.findByIdAndDelete(req.params.id);

        res.status(200).json({ success: true, data: {} });
    } catch (err) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

// @desc    Get System Stats
// @route   GET /api/admin/stats
// @access  Private/Admin
export const getSystemStats = async (req, res, next) => {
    try {
        const userCount = await User.countDocuments();
        let setting = await SystemSetting.findOne();
        if(!setting) setting = await SystemSetting.create({ chatLimitPer24h: 2 });

        const stats = {
            users: userCount,
            activeModels: 4, 
            systemHealth: 'Healthy',
            lastBackup: new Date().toISOString(),
            chatLimit: setting.chatLimitPer24h
        };
        res.status(200).json({ success: true, data: stats });
    } catch (err) {
         res.status(500).json({ success: false, error: 'Server Error' });
    }
};

// @desc    Get System Settings
// @route   GET /api/admin/settings
// @access  Private/Admin
export const getSettings = async (req, res, next) => {
    try {
        let setting = await SystemSetting.findOne();
        if (!setting) {
             setting = await SystemSetting.create({ chatLimitPer24h: 2 });
        }
        res.status(200).json({ success: true, data: setting });
    } catch (err) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

// @desc    Update System Settings
// @route   PUT /api/admin/settings
// @access  Private/Admin
export const updateSettings = async (req, res, next) => {
    try {
        let setting = await SystemSetting.findOne();
        if (!setting) {
            setting = await SystemSetting.create({ chatLimitPer24h: 2 });
        }

        if (req.body.chatLimitPer24h) {
            setting.chatLimitPer24h = req.body.chatLimitPer24h;
        }

        setting.updatedAt = Date.now();
        await setting.save();

        res.status(200).json({ success: true, data: setting });
    } catch (err) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};
// @desc    Get all disease cures
// @route   GET /api/admin/disease-cures
// @access  Private/Admin
export const getDiseaseCures = async (req, res, next) => {
    try {
        const cures = await DiseaseCure.find().sort({ cropType: 1 });
        res.status(200).json({ success: true, count: cures.length, data: cures });
    } catch (err) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

// @desc    Create/Update disease cure
// @route   POST /api/admin/disease-cures
// @access  Private/Admin
export const createOrUpdateDiseaseCure = async (req, res, next) => {
    try {
        const { diseaseName, displayName, treatment, cropType } = req.body;
        
        let cure = await DiseaseCure.findOne({ diseaseName });
        
        if (cure) {
            cure.displayName = displayName || cure.displayName;
            cure.treatment = treatment || cure.treatment;
            cure.cropType = cropType || cure.cropType;
            cure.updatedAt = Date.now();
            await cure.save();
        } else {
            cure = await DiseaseCure.create(req.body);
        }

        res.status(200).json({ success: true, data: cure });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message || 'Server Error' });
    }
};

// @desc    Delete disease cure
// @route   DELETE /api/admin/disease-cures/:id
// @access  Private/Admin
export const deleteDiseaseCure = async (req, res, next) => {
    try {
        await DiseaseCure.findByIdAndDelete(req.params.id);
        res.status(200).json({ success: true, data: {} });
    } catch (err) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};
