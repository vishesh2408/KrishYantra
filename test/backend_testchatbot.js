import axios from 'axios';
import dotenv from 'dotenv';
dotenv.config();

const API_KEY = process.env.GEMINI_API_KEY;
const LIST_URL = `https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`;

async function checkModels() {
    console.log(`\n🔑 Checking models with key: ${API_KEY ? API_KEY.substring(0,8)+'...' : 'MISSING'}\n`);
    try {
        const response = await axios.get(LIST_URL);
        console.log("✅ SUCCESS. Available Gemini Models:\n");
        
        const models = response.data.models || [];
        const geminiModels = models.filter(m => m.name.includes('gemini'));
        
        geminiModels.forEach(m => console.log(`  - ${m.name}`));
        console.log(`\n  Total: ${geminiModels.length} models\n`);
        
    } catch (error) {
        console.error("❌ FAILED to list models.");
        if (error.response) {
            console.error(`  Status: ${error.response.status} ${error.response.statusText}`);
            console.error("  Data:", JSON.stringify(error.response.data, null, 2));
        } else {
            console.error("  Error:", error.message);
        }
    }
}

async function testModel(version, model) {
    const url = `https://generativelanguage.googleapis.com/${version}/models/${model}:generateContent?key=${API_KEY}`;
    console.log(`\n🧪 Testing ${version}/models/${model}...`);
    try {
        const r = await axios.post(url, {
            contents: [{ parts: [{ text: 'Say hello in one word' }] }]
        });
        const reply = r.data?.candidates?.[0]?.content?.parts?.[0]?.text;
        console.log(`  ✅ SUCCESS! Reply: "${reply?.trim()}"`);
    } catch (e) {
        console.log(`  ❌ FAILED! Status: ${e.response?.status}`);
        console.log(`  Message: ${e.response?.data?.error?.message || e.message}`);
    }
}

async function run() {
    await checkModels();
    
    const modelsToTest = [
        'gemini-1.5-flash', 
        'gemini-1.5-flash-latest', 
        'gemini-flash-latest',
        'gemini-2.0-flash',
        'gemini-2.5-flash'
    ];
    const versions = ['v1', 'v1beta'];

    for (const version of versions) {
        console.log(`\n========== TESTING VERSION: ${version} ==========`);
        for (const model of modelsToTest) {
            await testModel(version, model);
        }
    }
}

run();
