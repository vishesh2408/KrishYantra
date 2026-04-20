import mongoose from 'mongoose';

const legalContentSchema = new mongoose.Schema({
    type: {
        type: String,
        required: true,
        enum: ['privacy_policy', 'terms_of_service', 'data_safety', 'target_audience', 'faq']
    },
    language: {
        type: String,
        default: 'en',
        enum: ['en', 'hi']
    },
    title: {
        type: String,
        required: true
    },
    content: {
        type: mongoose.Schema.Types.Mixed, // Store rich structured content
        required: true
    },
    version: {
        type: String,
        default: '1.0.0'
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Update the updatedAt timestamp on save
legalContentSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

// Add compound index for unique type per language
legalContentSchema.index({ type: 1, language: 1 }, { unique: true });

export default mongoose.model('LegalContent', legalContentSchema);
