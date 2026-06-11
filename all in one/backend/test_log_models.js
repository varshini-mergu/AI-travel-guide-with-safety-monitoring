const { GoogleGenerativeAI } = require('@google/generative-ai');
const fs = require('fs');
require('dotenv').config();

const apiKey = process.env.GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(apiKey);

async function run() {
    const models = ['gemini-pro', 'gemini-1.5-flash', 'gemini-1.0-pro'];
    let log = '';

    for (const m of models) {
        try {
            const model = genAI.getGenerativeModel({ model: m });
            await model.generateContent("Hi");
            log += `SUCCESS: ${m}\n`;
        } catch (e) {
            log += `FAIL: ${m} - ${e.message.split('\n')[0]}\n`;
        }
    }
    fs.writeFileSync('model_test_log.txt', log);
    console.log('Done.');
}
run();
