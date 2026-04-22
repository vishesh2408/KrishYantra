import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Alert from '../models/Alert.js';

dotenv.config();

const alerts = [
  {
    type: 'weather',
    title: 'Heavy rainfall predicted tomorrow',
    message: 'Secure irrigation and avoid chemical sprays.',
    icon: 'CloudRain',
    priority: 10,
    language: 'en'
  },
  {
    type: 'sowing',
    title: 'Optimal sowing window for Wheat',
    message: 'Window opens next week. Check seed treatment guide.',
    icon: 'Sprout',
    priority: 5,
    language: 'en'
  },
  {
    type: 'weather',
    title: 'कल भारी बारिश की भविष्यवाणी',
    message: 'सिंचाई सुरक्षित करें और रासायनिक छिड़काव से बचें।',
    icon: 'CloudRain',
    priority: 10,
    language: 'hi'
  },
  {
    type: 'sowing',
    title: 'गेहूं के लिए बुवाई का अनुकूल समय',
    message: 'खिड़की अगले सप्ताह खुलती है। बीज उपचार गाइड की जांच करें।',
    icon: 'Sprout',
    priority: 5,
    language: 'hi'
  }
];

const seedAlerts = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/crop_recommendation_db');
    
    // Clear existing
    await Alert.deleteMany();
    
    // Insert new
    await Alert.insertMany(alerts);
    
    console.log('✅ Initial Alerts Seeded');
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seedAlerts();
