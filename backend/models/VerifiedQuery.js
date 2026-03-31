import mongoose from 'mongoose';

const verifiedQuerySchema = new mongoose.Schema({
    question: {
        type: String,
        required: [true, 'Please add a question'],
        unique: true,
        trim: true
    },
    answer: {
        type: String,
        required: [true, 'Please add an answer']
    },
    category: {
        type: String,
        enum: ['crop', 'weather', 'disease', 'market', 'general'],
        default: 'general'
    },
    isActive: {
        type: Boolean,
        default: true
    },
    trendScore: {
        type: Number,
        default: 0 // Higher score means more relevant/trending
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true
});

export default mongoose.model('VerifiedQuery', verifiedQuerySchema);
