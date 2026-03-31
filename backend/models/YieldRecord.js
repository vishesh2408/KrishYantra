import mongoose from 'mongoose';

const yieldRecordSchema = new mongoose.Schema({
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
    state: { type: String, required: true },
    district: { type: String, required: true },
    year: { type: Number, required: true },
    season: { type: String, required: true },
    crop: { type: String, required: true },
    area: { type: Number, required: true }, // in hectares
    predictedYield: { type: Number, required: true }, // in tons
    rainfall: { type: Number }, // Optional now
    temperature: { type: Number },
    pesticides: { type: Number },
    
    // Agronomist Review Fields
    validationStatus: { type: String, enum: ['pending', 'approved', 'corrected', 'rejected'], default: 'pending' },
    agronomistFeedback: { type: String, default: '' },
    correctedYield: { type: Number, default: null },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    reviewedAt: { type: Date, default: null },

    createdAt: {
        type: Date,
        default: Date.now
    }
});

export default mongoose.model('YieldRecord', yieldRecordSchema);
