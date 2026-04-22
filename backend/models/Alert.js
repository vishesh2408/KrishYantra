import mongoose from 'mongoose';

const alertSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['weather', 'sowing', 'market', 'general'],
    default: 'general'
  },
  title: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  icon: {
    type: String,
    default: 'Bell' // Lucide icon name
  },
  isActive: {
    type: Boolean,
    default: true
  },
  priority: {
    type: Number,
    default: 0 // Higher is more important
  },
  language: {
    type: String,
    default: 'en'
  }
}, {
  timestamps: true
});

export default mongoose.model('Alert', alertSchema);
