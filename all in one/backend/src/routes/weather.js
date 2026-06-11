const express = require('express');
const router = express.Router();

// Known Indian cities → always search with India country code bias
const INDIA_CITIES = new Set([
  'goa', 'kerala', 'manali', 'leh', 'ladakh', 'mumbai', 'delhi', 'agra', 'jaipur', 'udaipur',
  'varanasi', 'rishikesh', 'haridwar', 'shimla', 'darjeeling', 'kolkata', 'chennai', 'hyderabad',
  'bengaluru', 'bangalore', 'pune', 'kochi', 'amritsar', 'jodhpur', 'mysore', 'ooty', 'coorg',
  'munnar', 'alleppey', 'alappuzha', 'varkala', 'hampi', 'ajmer', 'pushkar', 'ranthambore',
  'corbett', 'mussoorie', 'nainital', 'auli', 'chopta', 'spiti', 'lahaul', 'kasol', 'kheerganga',
  'mcleodganj', 'dharamshala', 'bir billing', 'valley of flowers', 'badrinath', 'kedarnath',
  'rajasthan', 'kashmir', 'sikkim', 'meghalaya', 'andaman', 'lakshadweep', 'gokarna', 'pondicherry',
]);

// Geocoding: resolve city name → lat/lon using Open-Meteo geocoding API (free, no key)
async function geocode(city) {
  const cityLower = city.toLowerCase().trim();
  const isIndian = INDIA_CITIES.has(cityLower) || cityLower.includes('india');

  // Remove "india" suffix if user typed it
  const cleanCity = city.replace(/,?\s*india$/i, '').trim();

  // Try India-specific first for known Indian places
  if (isIndian) {
    const urlIN = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cleanCity)}&count=10&language=en&format=json`;
    const resIN = await fetch(urlIN);
    const dataIN = await resIN.json();
    if (dataIN.results && dataIN.results.length > 0) {
      // Prefer Indian result
      const indian = dataIN.results.find(r => r.country_code === 'IN');
      if (indian) return { lat: indian.latitude, lon: indian.longitude, name: indian.name, country: indian.country, timezone: indian.timezone };
      // Fallback to first result if no Indian match
    }
  }

  // General search
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cleanCity)}&count=1&language=en&format=json`;
  const res = await fetch(url);
  const data = await res.json();
  if (!data.results || data.results.length === 0) throw new Error('City not found');
  const r = data.results[0];
  return { lat: r.latitude, lon: r.longitude, name: r.name, country: r.country, timezone: r.timezone };
}


// Fetch current + 7-day forecast from Open-Meteo (free, no key)
async function getWeather(lat, lon, timezone) {
  const tz = encodeURIComponent(timezone || 'auto');
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,wind_speed_10m,wind_gusts_10m,weathercode` +
    `&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max,weathercode,uv_index_max` +
    `&hourly=temperature_2m,precipitation_probability,wind_speed_10m` +
    `&timezone=${tz}&forecast_days=7`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Weather API error');
  return res.json();
}

// Derive climate risk scores from weather data
function analyzeRisk(weatherData, city) {
  const current = weatherData.current;
  const daily = weatherData.daily;

  const risks = [];
  let overallScore = 0; // 0-100

  // --- Flood risk ---
  const maxRain = Math.max(...(daily.precipitation_sum || [0]));
  let floodRisk = 0;
  if (maxRain > 50) floodRisk = 90;
  else if (maxRain > 30) floodRisk = 65;
  else if (maxRain > 15) floodRisk = 35;
  else if (maxRain > 5) floodRisk = 15;
  else floodRisk = 5;
  risks.push({ type: 'Flood', score: floodRisk, icon: '🌊', color: '#3B82F6', maxVal: `${maxRain.toFixed(1)} mm/day peak` });

  // --- Heatwave risk ---
  const maxTemp = Math.max(...(daily.temperature_2m_max || [0]));
  let heatRisk = 0;
  if (maxTemp > 42) heatRisk = 95;
  else if (maxTemp > 38) heatRisk = 75;
  else if (maxTemp > 33) heatRisk = 45;
  else if (maxTemp > 28) heatRisk = 20;
  else heatRisk = 5;
  risks.push({ type: 'Heatwave', score: heatRisk, icon: '🔥', color: '#EF4444', maxVal: `${maxTemp.toFixed(1)}°C peak` });

  // --- Storm/Wind risk ---
  const maxWindGust = current.wind_gusts_10m || 0;
  const maxDailyWind = Math.max(...(daily.wind_speed_10m_max || [0]));
  const windPeak = Math.max(maxWindGust, maxDailyWind);
  let stormRisk = 0;
  if (windPeak > 90) stormRisk = 90;
  else if (windPeak > 60) stormRisk = 65;
  else if (windPeak > 40) stormRisk = 40;
  else if (windPeak > 20) stormRisk = 15;
  else stormRisk = 5;
  risks.push({ type: 'Storm', score: stormRisk, icon: '⛈️', color: '#8B5CF6', maxVal: `${windPeak.toFixed(0)} km/h gusts` });

  // --- UV / Sunburn risk ---
  const maxUV = Math.max(...(daily.uv_index_max || [0]));
  let uvRisk = 0;
  if (maxUV >= 11) uvRisk = 90;
  else if (maxUV >= 8) uvRisk = 65;
  else if (maxUV >= 6) uvRisk = 40;
  else if (maxUV >= 3) uvRisk = 20;
  else uvRisk = 5;
  risks.push({ type: 'UV Exposure', score: uvRisk, icon: '☀️', color: '#F59E0B', maxVal: `UV Index ${maxUV.toFixed(1)} peak` });

  overallScore = Math.round((floodRisk * 0.3 + heatRisk * 0.3 + stormRisk * 0.25 + uvRisk * 0.15));

  // Generate early warnings
  const warnings = [];
  if (floodRisk >= 65) warnings.push({ level: 'HIGH', msg: `⚠️ Heavy rainfall expected (${maxRain.toFixed(0)} mm). Avoid low-lying areas and rivers.`, type: 'Flood' });
  else if (floodRisk >= 35) warnings.push({ level: 'MEDIUM', msg: `🌧️ Moderate rainfall. Carry rain gear and check local flood advisories.`, type: 'Flood' });

  if (heatRisk >= 75) warnings.push({ level: 'HIGH', msg: `🔥 Extreme heat alert (${maxTemp.toFixed(0)}°C). Stay hydrated, avoid midday sun.`, type: 'Heat' });
  else if (heatRisk >= 45) warnings.push({ level: 'MEDIUM', msg: `☀️ High temperatures expected. Wear sunscreen and light clothing.`, type: 'Heat' });

  if (stormRisk >= 65) warnings.push({ level: 'HIGH', msg: `⛈️ Strong winds/storms possible (${windPeak.toFixed(0)} km/h). Avoid open areas.`, type: 'Storm' });
  else if (stormRisk >= 40) warnings.push({ level: 'MEDIUM', msg: `💨 Gusty conditions. Secure loose belongings outdoors.`, type: 'Storm' });

  if (uvRisk >= 65) warnings.push({ level: 'HIGH', msg: `☀️ Dangerous UV levels (Index ${maxUV.toFixed(0)}). Apply SPF 50+ every 2 hours.`, type: 'UV' });

  if (warnings.length === 0) warnings.push({ level: 'LOW', msg: `✅ No significant climate risks detected. Enjoy your trip safely!`, type: 'General' });

  // Policy/Travel insights
  const insights = generateInsights(overallScore, maxTemp, maxRain, windPeak, maxUV);

  return { risks, overallScore, warnings, insights };
}

function generateInsights(score, maxTemp, maxRain, windPeak, maxUV) {
  const insights = [];
  if (score <= 20) {
    insights.push('🟢 Excellent travel conditions — low risk across all climate factors.');
    insights.push('📸 Great visibility expected for outdoor photography and sightseeing.');
    insights.push('🥾 Ideal conditions for trekking and outdoor activities.');
  } else if (score <= 45) {
    insights.push('🟡 Moderate conditions — some precautions recommended.');
    insights.push('🧴 Pack sunscreen (SPF 30+) and a light rain jacket.');
    insights.push('📱 Keep emergency contact numbers and local weather apps handy.');
  } else if (score <= 70) {
    insights.push('🟠 Elevated risk — careful planning required.');
    insights.push('🏨 Stay near your accommodation during peak risk hours (10am–3pm).');
    insights.push('🚗 Avoid mountain passes and river crossing roads after rainfall.');
    insights.push('💊 Carry oral rehydration salts and electrolyte tablets if heat is high.');
  } else {
    insights.push('🔴 High risk — consider postponing non-essential travel.');
    insights.push('📢 Monitor official disaster management authority alerts.');
    insights.push('🏥 Locate nearest hospitals and emergency services on arrival.');
    insights.push('📦 Prepare emergency kit: water, flashlight, first aid, cash.');
    insights.push('🛡️ Purchase comprehensive travel insurance before departure.');
  }

  if (maxTemp > 35) insights.push(`🌡️ Heat tip: Schedule outdoor activities before 9am or after 5pm.`);
  if (maxRain > 20) insights.push(`☔ Rain tip: Book flexible/refundable activities outdoors.`);
  if (windPeak > 50) insights.push(`💨 Wind tip: Avoid boat rides and elevated viewpoints on windy days.`);
  if (maxUV >= 8) insights.push(`🕶️ UV tip: Wear UV-protective sunglasses and UPF clothing.`);

  return insights;
}

// GET /api/weather?city=Manali
router.get('/', async (req, res) => {
  try {
    const { city } = req.query;
    if (!city || city.trim().length < 2) {
      return res.status(400).json({ error: 'Please provide a valid city name.' });
    }

    const geo = await geocode(city.trim());
    const weather = await getWeather(geo.lat, geo.lon, geo.timezone);
    const risk = analyzeRisk(weather, geo.name);

    // Build 7-day risk timeline
    const dailyRisk = (weather.daily.temperature_2m_max || []).map((maxT, i) => {
      const rain = weather.daily.precipitation_sum?.[i] || 0;
      const wind = weather.daily.wind_speed_10m_max?.[i] || 0;
      const uv = weather.daily.uv_index_max?.[i] || 0;
      const dayScore = Math.round(
        (rain > 30 ? 60 : rain > 10 ? 30 : 5) * 0.3 +
        (maxT > 38 ? 70 : maxT > 33 ? 40 : 10) * 0.3 +
        (wind > 60 ? 65 : wind > 30 ? 35 : 5) * 0.25 +
        (uv >= 8 ? 60 : uv >= 5 ? 30 : 5) * 0.15
      );
      return {
        date: weather.daily.time?.[i],
        maxTemp: maxT,
        minTemp: weather.daily.temperature_2m_min?.[i],
        rain,
        wind,
        uv,
        weatherCode: weather.daily.weathercode?.[i],
        riskScore: dayScore,
      };
    });

    res.json({
      location: { name: geo.name, country: geo.country, lat: geo.lat, lon: geo.lon },
      current: weather.current,
      daily: dailyRisk,
      risk,
    });
  } catch (err) {
    console.error('[Weather API]', err.message);
    if (err.message === 'City not found') {
      return res.status(404).json({ error: `City "${req.query.city}" not found. Try a major city name.` });
    }
    res.status(500).json({ error: 'Failed to fetch weather data. Please try again.' });
  }
});

module.exports = router;
