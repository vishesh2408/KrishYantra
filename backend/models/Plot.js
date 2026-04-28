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
  
  // Detailed Analysis Data
  crop: {
    nitrogen: Number,
    phosphorus: Number,
    potassium: Number,
    ph: Number,
    temperature: Number,
    humidity: Number,
    rainfall: Number
  },
  yield: {
    state: String,
    district: String,
    season: String,
    year: Number,
    area: Number,
    crop: String
  },
  fertilizer: {
    nitrogen: Number,
    phosphorus: Number,
    potassium: Number,
    phLevel: Number,
    temperature: Number,
    humidity: Number,
    rainfall: Number,
    moisture: Number
  },
  disease: {
    image: String
  },

  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

export default mongoose.model('Plot', plotSchema);
