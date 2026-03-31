import mongoose from 'mongoose';

const systemSettingSchema = new mongoose.Schema({
    chatLimitPer24h: {
        type: Number,
        default: 2
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// We only need one document for global settings
export default mongoose.model('SystemSetting', systemSettingSchema);
