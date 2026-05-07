import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

import VerifiedQuery from './models/VerifiedQuery.js';

const testFind = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        try {
            const queries = await VerifiedQuery.find({ isActive: true }).sort({ trendScore: -1 });
            console.log('Verified Queries Found:', queries.length);
        } catch (findErr) {
            console.error('Find Error:', findErr.message);
        }

        await mongoose.disconnect();
    } catch (err) {
        console.error('Connection Error:', err.message);
    }
};

testFind();
