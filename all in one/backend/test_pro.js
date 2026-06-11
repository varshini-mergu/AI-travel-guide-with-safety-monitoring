const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

async function testPro() {
    const apiKey = process.env.GEMINI_API_KEY;
    const genAI = new GoogleGenerativeAI(apiKey);

    console.log('Testing gemini-pro...');
    try {
        const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
        const result = await model.generateContent("Hi");
        console.log('SUCCESS gemini-pro');
        console.log(result.response.text());
    } catch (e) {
        console.log('FAIL gemini-pro:', e.message.substring(0, 50));
    }
}

testPro();
