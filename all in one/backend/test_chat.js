const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

async function testGemini() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        console.error('❌ GEMINI_API_KEY is missing');
        return;
    }
    console.log('✅ Found API Key:', apiKey.substring(0, 5) + '...');

    const genAI = new GoogleGenerativeAI(apiKey);

    const models = ['gemini-1.5-flash', 'gemini-pro', 'gemini-1.0-pro', 'gemini-1.5-flash-latest'];
    for (const m of models) {
        try {
            console.log(`TRYING ${m}...`);
            const model = genAI.getGenerativeModel({ model: m });
            const res = await model.generateContent("Hi");
            console.log(`SUCCESS ${m}`);
            console.log('RESPONSE:', res.response.text());
            return;
        } catch (e) {
            console.log(`FAIL ${m}: ${e.message.substring(0, 100)}`);
        }
    }
}

testGemini();
