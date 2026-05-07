import mongoose from 'mongoose';
import dotenv from 'dotenv';
import SoilRecord from './models/SoilRecord.js';
import YieldRecord from './models/YieldRecord.js';
import FertilizerRecord from './models/FertilizerRecord.js';
import DiseaseRecord from './models/DiseaseRecord.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/krishyantra';

async function checkCounts() {
    try {
        console.log('Connecting to:', MONGO_URI);
        await mongoose.connect(MONGO_URI);
        console.log('Connected to MongoDB');

        const query = { validationStatus: { $in: ['pending', 'approved', 'corrected'] } };

        const soil = await SoilRecord.find(query);
        const yieldData = await YieldRecord.find(query);
        const fertilizer = await FertilizerRecord.find(query);
        const disease = await DiseaseRecord.find(query);

        console.log('Soil Counts:', {
            total: soil.length,
            pending: soil.filter(i => i.validationStatus === 'pending').length,
            approved: soil.filter(i => i.validationStatus === 'approved').length,
            corrected: soil.filter(i => i.validationStatus === 'corrected').length
        });

        console.log('Yield Counts:', {
            total: yieldData.length,
            pending: yieldData.filter(i => i.validationStatus === 'pending').length,
            approved: yieldData.filter(i => i.validationStatus === 'approved').length,
            corrected: yieldData.filter(i => i.validationStatus === 'corrected').length
        });

        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

checkCounts();
