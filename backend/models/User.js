import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a name'],
  },
  email: {
    type: String,
    required: [true, 'Please add an email'],
    unique: true,
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Please add a valid email',
    ],
  },
  photo: {
    type: String,
    default: 'no-photo.jpg'
  },
  password: {
    type: String,
    required: [true, 'Please add a password'],
    minlength: 6,
    select: false,
  },
  roles: {
    type: [String],
    enum: ['user', 'farmer', 'agronomist', 'admin'],
    default: ['farmer']
  },
  status: {
    type: String,
    enum: ['active', 'pending', 'rejected'],
    default: 'active'
  },
  isVerified: {
    type: Boolean,
    default: false,
  },
  chatUsage: {
    count: { type: Number, default: 0 },
    lastReset: { type: Date, default: Date.now }
  },
  otp: {
    type: String,
    select: false,
  },
  otpExpire: Date,
  resetPasswordToken: String,
  resetPasswordExpire: Date,

  // User Preferences (stored in DB for persistence across devices)
  preferences: {
    // Appearance
    theme: { type: String, enum: ['light', 'dark'], default: 'light' },
    temperatureUnit: { type: String, enum: ['celsius', 'fahrenheit'], default: 'celsius' },
    language: { type: String, default: 'en' },

    // Location
    defaultLocation: {
      lat: { type: Number, default: 28.61 },
      lon: { type: Number, default: 77.20 },
      name: { type: String, default: 'New Delhi, India' }
    },
    autoDetectLocation: { type: Boolean, default: true },

    // Security
    twoFactorEnabled: { type: Boolean, default: false },
    loginNotifications: { type: Boolean, default: true },
    sessionTimeout: { type: Number, default: 30 },

    // Notifications
    weatherAlerts: { type: Boolean, default: true },
    marketUpdates: { type: Boolean, default: true },
    cropReminders: { type: Boolean, default: true },
    pushNotifications: { type: Boolean, default: true },
  }
}, {
  timestamps: true
});

// Encrypt password using bcrypt
userSchema.pre('save', async function() {
  if (!this.isModified('password')) {
    return;
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Sign JWT and return
userSchema.methods.getSignedJwtToken = function(role) {
  // Use provided role or default to the first role in the array
  const selectedRole = role || (this.roles && this.roles.length > 0 ? this.roles[0] : 'user');
  return jwt.sign({ id: this._id, role: selectedRole }, process.env.JWT_SECRET || 'secret', {
    expiresIn: process.env.JWT_EXPIRE || '30d',
  });
};

// Match user entered password to hashed password in database
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.model('User', userSchema);
