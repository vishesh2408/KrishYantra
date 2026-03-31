import mongoose from 'mongoose';

const fertilizerRecordSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    plotId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Plot',
        required: false
    },
    nitrogen: { type: Number, required: true },
    phosphorus: { type: Number, required: true },
    potassium: { type: Number, required: true },
    temperature: { type: Number, required: true },
    humidity: { type: Number, required: true },
    moisture: { type: Number, required: true },
    soilType: { type: String, required: true },
    cropType: { type: String, required: true },
    fertilizerRecommended: { type: String, required: true },

    // Agronomist Review Fields
    validationStatus: { type: String, enum: ['pending', 'approved', 'corrected', 'rejected'], default: 'pending' },
    agronomistFeedback: { type: String, default: '' },
    correctedFertilizer: { type: String, default: null },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    reviewedAt: { type: Date, default: null },

    createdAt: {
        type: Date,
        default: Date.now
    }
});

export default mongoose.model('FertilizerRecord', fertilizerRecordSchema);
