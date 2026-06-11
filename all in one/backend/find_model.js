const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const apiKey = process.env.GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(apiKey);

async function checkModel(modelName) {
    try {
        console.log(`Testing ${modelName}...`);
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent("Test");
        const response = await result.response;
        console.log(`✅ SUCCESS: ${modelName} works!`);
        return true;
    } catch (error) {
        console.log(`❌ FAIL: ${modelName} - ${error.message.split(']')[1] || error.message}`);
        return false;
    }
}

async function findWorkingModel() {
    const models = [
        'gemini-1.5-flash',
        'gemini-1.5-flash-latest',
        'gemini-pro',
        'gemini-1.0-pro',
        'gemini-1.5-pro'
    ];

    for (const m of models) {
        if (await checkModel(m)) {
            console.log(`\n🎉 RECOMMENDED FIX: Change model to "${m}"`);
            return;
        }
    }
    console.log('\n❌ No working models found. Please check your API Key.');
}

findWorkingModel();
