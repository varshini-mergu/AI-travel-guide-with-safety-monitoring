const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const itineraryController = require('../controllers/itineraryController');

// ML-based recommendations
router.get('/recommend', aiController.getRecommendations);

// Gemini-powered itinerary generation
router.post('/itinerary', itineraryController.generateItinerary);

// Gemini-powered travel tips
router.post('/travel-tips', itineraryController.getTravelTips);

// Gemini-powered budget estimation
router.post('/budget-estimate', itineraryController.getBudgetEstimate);

module.exports = router;
