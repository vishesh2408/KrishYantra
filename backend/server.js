import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import cluster from 'cluster';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoSanitize from 'mongo-sanitize';
// xss-clean and hpp are NOT compatible with Express 5 (they reassign req.query which is read-only)
// Using inline sanitization for req.body instead
import rateLimit from 'express-rate-limit';
import { createServer } from 'http';
import * as socketIO from './utils/socket.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Routes Imports
import authRoutes from './routes/authRoutes.js';
import agronomistRoutes from './routes/agronomistRoutes.js';
import soilRoutes from './routes/soilRoutes.js';
import yieldRoutes from './routes/yieldRoutes.js';
import weatherRoutes from './routes/weatherRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import marketRoutes from './routes/marketRoutes.js';
import expertRoutes from './routes/expertRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import supportRoutes from './routes/supportRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import queryRoutes from './routes/queryRoutes.js';
import verifiedQueryRoutes from './routes/verifiedQueryRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';
import imdRoutes from './routes/imdRoutes.js';
import plotRoutes from './routes/plotRoutes.js';
import legalRoutes from './routes/legalRoutes.js';
import alertRoutes from './routes/alertRoutes.js';
import { seedDiseaseCures } from './utils/seedCures.js';

dotenv.config();


// Use WEB_CONCURRENCY (set by Render) or fallback to 1 for local dev to avoid Socket.io issues
const totalCPUs = parseInt(process.env.WEB_CONCURRENCY) || (process.env.NODE_ENV === 'production' ? os.cpus().length : 1);

if (cluster.isPrimary && totalCPUs > 1) {
  console.log(`🚀 Primary Process ${process.pid} is running`);
  console.log(`🔥 Forking ${totalCPUs} workers for Load Balancing...`);

  // Fork workers
  for (let i = 0; i < totalCPUs; i++) {
    cluster.fork();
  }

  // Handle worker exit (Restart for high availability)
  cluster.on('exit', (worker, code, signal) => {
    console.warn(`❌ Worker ${worker.process.pid} died. Restarting...`);
    cluster.fork();
  });
} else {
    // If not primary or totalCPUs is 1, continue with server initialization
    const app = express();
    const PORT = process.env.PORT || 5000;
  const FRONTEND_URI = process.env.FRONTEND_URI || 'http://localhost:5173';

  // Middleware
  app.use(helmet({
    crossOriginOpenerPolicy: { policy: "same-origin-allow-popups" },
    crossOriginResourcePolicy: { policy: "cross-origin" }
  }));
  app.use(cors({
    origin: true, // Allow all origins for development
    credentials: true
  }));
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ limit: '10mb', extended: true }));

  // Data Sanitization against NoSQL Injection
  app.use((req, res, next) => {
    try {
      if (req.body && typeof req.body === 'object') {
        try {
          req.body = mongoSanitize(req.body);
        } catch (e) {
          // If reassignment fails, try to mutate the existing object
          const sanitized = mongoSanitize(req.body);
          Object.keys(req.body).forEach(key => {
            if (!(key in sanitized)) delete req.body[key];
          });
          Object.assign(req.body, sanitized);
        }
      }
      
      // Sanitizing query/params if they are writable
      if (req.query && typeof req.query === 'object') {
        try { req.query = mongoSanitize(req.query); } catch (e) { /* Read-only getter */ }
      }
      if (req.params && typeof req.params === 'object') {
        try { req.params = mongoSanitize(req.params); } catch (e) { /* Read-only getter */ }
      }
    } catch (err) {
      console.warn('Sanitization skipped for this request:', err.message);
    }
    next();
  });

  // Data Sanitization against XSS (inline, Express 5 compatible)
  // Only sanitize req.body since req.query/params are read-only getters in Express 5
  app.use((req, res, next) => {
    if (req.body && typeof req.body === 'object') {
      const sanitize = (obj) => {
        for (const key in obj) {
          if (typeof obj[key] === 'string') {
            obj[key] = obj[key].replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\"/g, '&quot;');
          } else if (typeof obj[key] === 'object' && obj[key] !== null) {
            sanitize(obj[key]);
          }
        }
      };
      sanitize(req.body);
    }
    next();
  });

  // Rate Limiting
  const limiter = rateLimit({
    windowMs: 10 * 60 * 1000, // 10 minutes
    max: 2000, // Increased limit for development/heavy usage
    message: 'Too many requests from this IP, please try again after 10 minutes'
  });
  app.use('/api', limiter);

  // Database Connection (Each worker has its own connection pool)
  mongoose
    .connect(process.env.MONGO_URI || 'mongodb://localhost:27017/crop_recommendation_db')
    .then(async () => {
      console.log(`✅ Worker ${process.pid} connected to MongoDB`);
      // Initial Seeding for Admin Management of Cures
      await seedDiseaseCures();
    })
    .catch((err) => console.error(`❌ Worker ${process.pid} MongoDB connection error:`, err));

  // Serve static uploads
  app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

  // Use Routes
  app.use('/api/auth', authRoutes);
  app.use('/api/agronomist', agronomistRoutes);
  app.use('/api/soil', soilRoutes);
  app.use('/api/yield', yieldRoutes);
  app.use('/api/weather', weatherRoutes);
  app.use('/api/ai', aiRoutes);
  app.use('/api/market', marketRoutes);
  app.use('/api/expert', expertRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/support', supportRoutes);
  app.use('/api/chat', chatRoutes);
  app.use('/api/verified-queries', verifiedQueryRoutes);
  app.use('/api/queries', queryRoutes);
  app.use('/api/settings', settingsRoutes);
  app.use('/api/imd', imdRoutes);
  app.use('/api/plots', plotRoutes);
  app.use('/api/legal', legalRoutes);
  app.use('/api/alerts', alertRoutes);

  app.get('/', (req, res) => {
    res.send(`API is running on Worker ${process.pid}`);
  });

  // Start Server
  const httpServer = createServer(app);
  
  // Initialize Socket.io
  socketIO.init(httpServer);

  httpServer.listen(PORT, () => {
    console.log(`🚀 Worker ${process.pid} started on port ${PORT} with Real-time Sync`);
  });
}
