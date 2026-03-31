import mongoose from 'mongoose';

const plotSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: [true, 'Please add a plot name'],
    trim: true
  },
  area: {
    type: Number,
    required: [true, 'Please add the area of the plot in Hectares']
  },
  location: {
    type: String,
    required: [true, 'Please add a location or address for the plot']
  },
  coordinates: {
    lat: Number,
    lon: Number
  },
  soilType: {
    type: String,
    enum: ['Alluvial', 'Black', 'Red', 'Laterite', 'Desert', 'Mountain', 'Other', 'Unknown'],
    default: 'Unknown'
  },
  primaryCrop: {
    type: String,
    default: ''
  },
  description: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

export default mongoose.model('Plot', plotSchema);
