import mongoose from 'mongoose';

const accountDeletionRequestSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    email: {
        type: String,
        required: true
    },
    reason: {
        type: String,
        required: false
    },
    status: {
        type: String,
        enum: ['pending', 'processed', 'cancelled'],
        default: 'pending'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
}, { timestamps: true });

const AccountDeletionRequest = mongoose.model('AccountDeletionRequest', accountDeletionRequestSchema);

export default AccountDeletionRequest;
