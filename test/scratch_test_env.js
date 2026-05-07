import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

console.log('MONGO_URI:', process.env.MONGO_URI ? 'FOUND' : 'MISSING');
console.log('JWT_SECRET:', process.env.JWT_SECRET ? 'FOUND' : 'MISSING');
