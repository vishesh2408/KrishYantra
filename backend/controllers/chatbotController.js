import axios from 'axios';
import User from '../models/User.js';
import SystemSetting from '../models/SystemSetting.js';
import VerifiedQuery from '../models/VerifiedQuery.js';
import { createClient } from 'redis';

// API Key
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

// Optimized URLs for Performance (to prevent Render 30s timeout)
const PRIMARY_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${GEMINI_API_KEY}`;
const FALLBACK_URL = `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;

// Redis Client Setup
let redisClient;
(async () => {
    try {
        redisClient = createClient({ url: process.env.REDIS_URL || 'redis://localhost:6379' });
        redisClient.on('error', (err) => console.error('Redis Client Error: Redis might not be running.')); 
        await redisClient.connect();
        console.log('Redis Connected for Chatbot Cache');
    } catch (err) {
        console.warn('Redis Connection Failed. Caching disabled.');
        redisClient = null;
    }
})();

export const chat = async (req, res, next) => {
    try {
        const { message } = req.body;
        const userId = req.user.id; 

        if (!message) {
            return res.status(400).json({ success: false, error: 'Please provide a message' });
        }

        // --- STEP 0: Check Verified Queries (Bypass AI & Rate Limit) ---
        // 1. Try Cache
        const cacheKey = `verified_q:${message.trim().toLowerCase()}`;
        if (redisClient && redisClient.isOpen) {
            try {
                const cachedAnswer = await redisClient.get(cacheKey);
                if (cachedAnswer) {
                    return res.status(200).json({ success: true, reply: cachedAnswer, source: 'verified_cache' });
                }
            } catch (e) {
                console.error("Redis Get Error", e);
            }
        }

        // 2. Try DB (Exact match on question text)
        // We use a case-insensitive regex for better matching
        const verifiedMatch = await VerifiedQuery.findOne({ 
            question: { $regex: new RegExp(`^${message.trim()}$`, 'i') },
            isActive: true 
        });

        if (verifiedMatch) {
            // Cache it
            if (redisClient && redisClient.isOpen) {
                try {
                    await redisClient.set(cacheKey, verifiedMatch.answer, { EX: 3600 * 24 * 60 }); // Cache for 60 days (2 months)
                } catch (e) { console.error("Redis Set Error", e); }
            }
            // Return Verified Answer (No AI Limit Check needed)
            return res.status(200).json({ success: true, reply: verifiedMatch.answer, source: 'verified_db' });
        }


        // --- Normal AI Flow (Rate Limited) ---

        // 1. Get System Limit
        let setting = await SystemSetting.findOne();
        if (!setting) {
            setting = await SystemSetting.create({ chatLimitPer24h: 2 });
        }
        const LIMIT = setting.chatLimitPer24h;

        // 2. Get User Usage
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ success: false, error: 'User not found' });
        }
        
        const now = new Date();
        if (!user.chatUsage) user.chatUsage = { count: 0, lastReset: now }; // Handle legacy docs

        const lastReset = new Date(user.chatUsage.lastReset);
        const timeDiff = now - lastReset;
        const hoursDiff = timeDiff / (1000 * 60 * 60);

        // 3. Reset if > 24 hours
        if (hoursDiff >= 24) {
            user.chatUsage.count = 0;
            user.chatUsage.lastReset = now;
        }

        // 4. Check Limit
        if (user.chatUsage.count >= LIMIT) {
            // Fetch suggestions to show user
            const suggestions = await VerifiedQuery.find({ isActive: true }).sort({ trendScore: -1 }).limit(3);
            
            return res.status(429).json({ 
                success: false, 
                error: `Daily chat limit reached (${LIMIT} chats/24h). Try "Verified/Trending Questions" below which are unlimited!`,
                limit: LIMIT,
                remaining: 0,
                suggestion: suggestions
            });
        }

        // 5. Build role-based prompt
        const rolePrompts = {
            user: `You are KrishYantra, an expert AI agricultural assistant for farmers. Help with crop recommendations, soil health, weather guidance, pest control, fertilizer advice, and farming best practices. Keep answers practical and farmer-friendly. Query: "${message}"`,
            agronomist: `You are KrishYantra AI, an advanced assistant for agronomists and agricultural experts. Provide scientific, data-driven analysis on crop science, soil chemistry, plant pathology, yield optimization, and research-grade agricultural insights. Use technical terminology where appropriate. Query: "${message}"`,
            admin: `You are KrishYantra AI, an administrative assistant for the platform admin. Help with system analytics, user management insights, platform performance, agricultural data trends, and operational decisions. Query: "${message}"`
        };

        const systemPrompt = rolePrompts[user.role] || rolePrompts['user'];

        // 6. Call API
        try {
            let response;
            try {
                // Try Primary (v1 gemini-2.5-flash)
                response = await axios.post(PRIMARY_URL, {
                    contents: [{ parts: [{ text: systemPrompt }] }]
                });
            } catch (primaryErr) {
                console.warn("Primary Gemini API Failed, attempting fallback...");
                // Try Fallback (v1beta gemini-flash-latest)
                response = await axios.post(FALLBACK_URL, {
                    contents: [{ parts: [{ text: systemPrompt }] }]
                });
            }

            const reply = response.data?.candidates?.[0]?.content?.parts?.[0]?.text || "I'm sorry, I couldn't process that request right now.";

            // 6. Increment Usage
            user.chatUsage.count += 1;
            await user.save();

            res.status(200).json({ 
                success: true, 
                reply,
                usage: {
                    count: user.chatUsage.count,
                    limit: LIMIT,
                    remaining: LIMIT - user.chatUsage.count
                }
            });

        } catch (apiError) {
            const status = apiError.response?.status || 500;
            const errorMsg = apiError.response?.data?.error?.message || apiError.message;
            console.error(`Gemini API Error (Both Primary & Fallback Failed) [Status ${status}]:`, errorMsg);
            
            // Return 503 (Service Unavailable) instead of 502 (Bad Gateway)
            res.status(503).json({ 
                success: false, 
                error: 'AI Service currently unavailable.',
                details: process.env.NODE_ENV === 'development' ? errorMsg : undefined
            });
        }

    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};

// @desc    Get Verified/Trending Questions for Suggestions
// @route   GET /api/chat/suggestions
export const getSuggestions = async (req, res, next) => {
    try {
        const queries = await VerifiedQuery.find({ isActive: true }).sort({ trendScore: -1 }).limit(10);
        res.status(200).json({ success: true, count: queries.length, data: queries });
    } catch (err) {
        res.status(500).json({ success: false, error: 'Server Error' });
    }
};
