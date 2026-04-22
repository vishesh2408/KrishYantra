import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../.env') });

const seedTester = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('📡 Connected to MongoDB for seeding...');

        const testerEmail = 'tester@krishyantra.ai';
        const existingUser = await User.findOne({ email: testerEmail });

        if (existingUser) {
            console.log('✅ Tester account already exists. Updating password to "Tester@123"...');
            existingUser.password = 'Tester@123';
            existingUser.isVerified = true;
            existingUser.roles = ['farmer', 'agronomist', 'admin'];
            await existingUser.save();
        } else {
            console.log('🚀 Creating new Tester account...');
            await User.create({
                name: 'KrishYantra Tester',
                email: testerEmail,
                password: 'Tester@123',
                roles: ['farmer', 'agronomist', 'admin'],
                isVerified: true,
                status: 'active'
            });
            console.log('🎉 Tester account created successfully!');
        }

        await mongoose.disconnect();
        process.exit(0);
    } catch (err) {
        console.error('❌ Seeding error:', err);
        process.exit(1);
    }
};

seedTester();
