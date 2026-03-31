import mongoose from 'mongoose';

const soilRecordSchema = new mongoose.Schema({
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
    ph: { type: Number, required: true },
    temperature: { type: Number, required: true },
    humidity: { type: Number, required: true },
    rainfall: { type: Number, required: true },
    location: {
        type: String,
        default: 'Unknown'
    },
    cropRecommended: String,
    
    // Agronomist Review Fields
    validationStatus: {
        type: String,
        enum: ['pending', 'approved', 'corrected', 'rejected'],
        default: 'pending'
    },
    agronomistFeedback: {
        type: String, // Expert comments on cultivation, fertilizer, etc.
        default: ''
    },
    correctedCrop: {
        type: String, // If Agronomist changes recommendation
        default: null
    },
    reviewedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    reviewedAt: {
        type: Date,
        default: null
    },
    
    createdAt: {
        type: Date,
        default: Date.now
    }
});

export default mongoose.model('SoilRecord', soilRecordSchema);
