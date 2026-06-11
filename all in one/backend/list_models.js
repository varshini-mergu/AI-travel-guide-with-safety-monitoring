const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function list() {
    // Unfortunately the Node SDK doesn't expose listModels directly easily in 0.17+ unless via model manager?
    // But wait, valid API keys should at least return something.
    // Actually, I can use a raw fetch to check.

    const key = process.env.GEMINI_API_KEY;
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${key}`;

    try {
        const response = await fetch(url);
        const data = await response.json();
        console.log('API RESPONSE STATUS:', response.status);
        if (data.error) {
            console.log('API ERROR:', JSON.stringify(data.error, null, 2));
        } else {
            console.log('AVAILABLE MODELS:');
            (data.models || []).forEach(m => console.log(m.name));
        }
    } catch (e) {
        console.log('FETCH ERROR:', e.message);
    }
}

list();
