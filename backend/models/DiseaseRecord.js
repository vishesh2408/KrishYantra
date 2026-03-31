import mongoose from 'mongoose';

const diseaseRecordSchema = new mongoose.Schema({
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
    diseaseName: { type: String, required: true },
    confidence: { type: Number },
    imagePath: { type: String }, // Optional if using local storage
    description: { type: String },

    // Agronomist Review Fields
    validationStatus: { type: String, enum: ['pending', 'approved', 'corrected', 'rejected'], default: 'pending' },
    agronomistFeedback: { type: String, default: '' },
    correctedDisease: { type: String, default: null }, // Critical for training
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    reviewedAt: { type: Date, default: null },

    createdAt: {
        type: Date,
        default: Date.now
    }
});

export default mongoose.model('DiseaseRecord', diseaseRecordSchema);
