import mongoose from 'mongoose';

const farmerQuerySchema = new mongoose.Schema({
    farmerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    question: {
        type: String,
        required: [true, 'Please add a question'],
        trim: true
    },
    agronomistId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    answer: {
        type: String
    },
    status: {
        type: String,
        enum: ['pending', 'answered'],
        default: 'pending'
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    answeredAt: {
        type: Date
    }
});

export default mongoose.model('FarmerQuery', farmerQuerySchema);
