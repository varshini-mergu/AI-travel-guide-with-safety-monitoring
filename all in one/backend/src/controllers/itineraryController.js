const { GoogleGenerativeAI } = require('@google/generative-ai');

function getGeminiClient() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        throw new Error('GEMINI_API_KEY is not set in environment variables');
    }
    return new GoogleGenerativeAI(apiKey);
}

function withTimeout(promise, ms) {
    return Promise.race([
        promise,
        new Promise((_, reject) =>
            setTimeout(() => reject(new Error('timeout')), ms)
        ),
    ]);
}

// --- MOCK DATA GENERATORS ---
const getMockItinerary = (destination, days) => ({
    title: `Trip to ${destination}`,
    summary: `A perfectly planned ${days}-day trip to explore the best of ${destination}, featuring local culture, food, and hidden gems.`,
    totalBudget: { min: 15000, max: 30000, currency: "INR" },
    bestTimeToVisit: "October to March",
    packingTips: ["Comfortable walking shoes", "Sunscreen and sunglasses", "Power bank", "Light cotton clothes"],
    culturalTips: ["Remove shoes before entering temples", "Respect local customs", "Ask before taking photos of people"],
    safetyTips: ["Keep valuables safe", "Use registered transport", "Drink bottled water"],
    days: Array.from({ length: days }).map((_, i) => ({
        day: i + 1,
        theme: i === 0 ? "Arrival & Local Exploration" : i === days - 1 ? "Souvenirs & Departure" : "Adventure & Sightseeing",
        activities: [
            { time: "Morning", activity: `Visit popular landmarks in ${destination}`, place: `${destination} City Center`, cost: "₹500", tip: "Go early to beat the crowd" },
            { time: "Afternoon", activity: "Local food tasting tour", place: "Market Square", cost: "₹800", tip: "Try the street food specialties" },
            { time: "Evening", activity: "Sunset view and relaxation", place: "Scenic Viewpoint", cost: "Free", tip: "Best spot for photography" }
        ],
        meals: { breakfast: "Local Cafe", lunch: "Authentic Thali", dinner: "Fine Dining" },
        accommodation: "Boutique Hotel or Homestay",
        transport: "Private Cab / Auto Rickshaw",
        dailyBudget: { min: 3000, max: 5000 }
    }))
});

const getMockTips = (destination) => ({
    destination: destination,
    bestTimeToVisit: "October to March",
    avgDailyBudget: { budget: "₹2,000", mid: "₹5,000", luxury: "₹10,000+" },
    topAttractions: ["Historic Fort", "City Museum", "Botanical Gardens", "Local Market", "Ancient Temple"],
    localFood: ["Spicy Curry", "Street Snacks", "Sweet Delicacy", "Refreshing Drink"],
    safetyRating: "Moderate",
    safetyTips: ["Stay in well-lit areas", "Avoid isolated places at night", "Keep emergency numbers handy"],
    packingEssentials: ["Umbrella/Raincoat", "Medical Kit", "Universal Adapter", "Scarf/Shawl"],
    localTransport: ["Metro", "Bus", "Auto Rickshaw"],
    culturalDosAndDonts: {
        do: ["Greet with Namaste", "Dress modestly", "Try local language"],
        dont: ["Don't point feet at people", "Don't discuss sensitive topics"]
    },
    nearbyPlaces: ["Scenic Hill Station", "Waterfall", "Heritage Village"],
    funFact: `${destination} is known for its rich history and vibrant culture.`
});

const getMockBudget = (destination, days, travelers, budgetLevel) => ({
    destination: destination,
    days: days,
    travelers: travelers,
    budgetLevel: budgetLevel,
    breakdown: {
        accommodation: { perNight: 2500, total: 2500 * days },
        food: { perDay: 1500, total: 1500 * days },
        transport: { perDay: 800, total: 800 * days },
        activities: { perDay: 1000, total: 1000 * days },
        shopping: { estimated: 5000 },
        miscellaneous: { estimated: 2000 }
    },
    grandTotal: { min: 20000, max: 35000, currency: "INR" },
    savingTips: ["Book in advance", "Eat at local dhabas", "Use public transport"]
});

// POST /api/ai/itinerary
exports.generateItinerary = async (req, res) => {
    const { destination, days, budget, travelStyle, interests, language = 'English' } = req.body;
    if (!destination || !days) return res.status(400).json({ error: 'Destination and days are required' });

    try {
        const genAI = getGeminiClient();
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' }); // Reverted to 1.5-flash

        const prompt = `You are an expert India travel planner. Generate a detailed ${days}-day itinerary for ${destination}, India in ${language}.
Budget Level: ${budget || 'Medium'}
Travel Style: ${travelStyle || 'Mixed'}
Interests: ${interests || 'General sightseeing'}

IMPORTANT: Return your response as a valid JSON object (NO markdown, NO code blocks, ONLY raw JSON) with this structure:
{
  "title": "Your Trip to ${destination}",
  "summary": "A brief 2-line summary of the trip",
  "totalBudget": { "min": number, "max": number, "currency": "INR" },
  "bestTimeToVisit": "season/month",
  "packingTips": ["tip1", "tip2", "tip3", "tip4"],
  "culturalTips": ["tip1", "tip2", "tip3"],
  "safetyTips": ["tip1", "tip2", "tip3"],
  "days": [
    {
      "day": 1,
      "theme": "Theme for the day",
      "activities": [
        { "time": "Morning", "activity": "...", "place": "...", "cost": "₹amount or Free", "tip": "local tip" },
        { "time": "Afternoon", "activity": "...", "place": "...", "cost": "₹amount", "tip": "..." },
        { "time": "Evening", "activity": "...", "place": "...", "cost": "₹amount or Free", "tip": "..." }
      ],
      "meals": { "breakfast": "suggestion", "lunch": "suggestion", "dinner": "suggestion" },
      "accommodation": "Hotel/stay suggestion",
      "transport": "How to get around",
      "dailyBudget": { "min": number, "max": number }
    }
  ]
}
Make the itinerary authentic, practical, and include local hidden gems. Costs should be in INR.`;

        const result = await withTimeout(
            model.generateContent({
                contents: [{ role: 'user', parts: [{ text: prompt }] }],
                generationConfig: { temperature: 0.7, topP: 0.9, maxOutputTokens: 4096 },
            }),
            30000
        );

        let text = result?.response?.text?.();
        if (!text) throw new Error('No response from AI');
        text = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        const itinerary = JSON.parse(text);
        return res.json(itinerary);

    } catch (error) {
        console.error('Itinerary Error (using mock):', error.message);
        // Fallback to mock data on error (e.g. location restrictions)
        res.json(getMockItinerary(destination, days));
    }
};

// POST /api/ai/travel-tips
exports.getTravelTips = async (req, res) => {
    const { destination } = req.body;
    if (!destination) return res.status(400).json({ error: 'Destination is required' });

    try {
        const genAI = getGeminiClient();
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

        const prompt = `Give me quick travel tips for ${destination}, India. Return as valid JSON (no markdown, no code blocks):
{
  "destination": "${destination}",
  "bestTimeToVisit": "months",
  "avgDailyBudget": { "budget": "₹amount", "mid": "₹amount", "luxury": "₹amount" },
  "topAttractions": ["place1", "place2", "place3", "place4", "place5"],
  "localFood": ["dish1", "dish2", "dish3", "dish4", "dish5"],
  "safetyRating": "Safe/Moderate/Caution",
  "safetyTips": ["tip1", "tip2", "tip3"],
  "packingEssentials": ["item1", "item2", "item3", "item4"],
  "localTransport": ["mode1", "mode2", "mode3"],
  "culturalDosAndDonts": { "do": ["do1", "do2", "do3"], "dont": ["dont1", "dont2", "dont3"] },
  "nearbyPlaces": ["place1", "place2", "place3"],
  "funFact": "An interesting fact about the place"
}`;

        const result = await withTimeout(
            model.generateContent({
                contents: [{ role: 'user', parts: [{ text: prompt }] }],
                generationConfig: { temperature: 0.6, maxOutputTokens: 2048 },
            }),
            15000
        );

        let text = result?.response?.text?.();
        if (!text) throw new Error('No response from AI');
        text = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        return res.json(JSON.parse(text));

    } catch (error) {
        console.error('Travel Tips Error (using mock):', error.message);
        res.json(getMockTips(destination));
    }
};

// POST /api/ai/budget-estimate
exports.getBudgetEstimate = async (req, res) => {
    const { destination, days, travelers, budgetLevel } = req.body;
    if (!destination || !days) return res.status(400).json({ error: 'Destination and days required' });

    try {
        const genAI = getGeminiClient();
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

        const prompt = `Estimate the total trip budget for ${travelers || 1} traveler(s) visiting ${destination}, India for ${days} days with a ${budgetLevel || 'medium'} budget. Return as valid JSON (no markdown):
{
  "destination": "${destination}",
  "days": ${days},
  "travelers": ${travelers || 1},
  "budgetLevel": "${budgetLevel || 'medium'}",
  "breakdown": {
    "accommodation": { "perNight": number, "total": number },
    "food": { "perDay": number, "total": number },
    "transport": { "perDay": number, "total": number },
    "activities": { "perDay": number, "total": number },
    "shopping": { "estimated": number },
    "miscellaneous": { "estimated": number }
  },
  "grandTotal": { "min": number, "max": number, "currency": "INR" },
  "savingTips": ["tip1", "tip2", "tip3"]
}
All amounts should be in INR. Be realistic with current Indian prices.`;

        const result = await withTimeout(
            model.generateContent({
                contents: [{ role: 'user', parts: [{ text: prompt }] }],
                generationConfig: { temperature: 0.5, maxOutputTokens: 1024 },
            }),
            15000
        );

        let text = result?.response?.text?.();
        if (!text) throw new Error('No response');
        text = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        return res.json(JSON.parse(text));

    } catch (error) {
        console.error('Budget Error (using mock):', error.message);
        res.json(getMockBudget(destination, days, travelers, budgetLevel));
    }
};
