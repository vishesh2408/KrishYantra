import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Fix __dirname for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load env vars
dotenv.config();

const migrate = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected...');

        const usersCollection = mongoose.connection.collection('users');
        const users = await usersCollection.find({}).toArray();

        console.log(`Found ${users.length} users.`);

        for (const user of users) {
             // If user has old 'role' field and 'roles' is default or missing
             if (user.role && (!user.roles || (user.roles.length === 1 && user.roles[0] === 'farmer' && user.role !== 'farmer'))) {
                 console.log(`Migrating user ${user.email} from role '${user.role}' in roles array.`);
                 
                 await usersCollection.updateOne(
                     { _id: user._id },
                     { 
                         $set: { roles: [user.role] },
                         // Optional: $unset: { role: "" } // Keep it for safety for now
                     }
                 );
                 console.log('Updated.');
             }
        }

        console.log('Migration complete.');
        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

migrate();
