const express = require('express');
const router = express.Router();
const CollabTrip = require('../models/CollabTrip');
const auth = require('../middleware/auth');

// POST /api/collab - Create new collab trip (auth required)
router.post('/', auth, async (req, res) => {
  try {
    const { destination, days, budget, attractions } = req.body;
    
    let shareCode;
    let existingTrip;
    
    // Generate unique share code
    do {
      shareCode = CollabTrip.generateShareCode();
      existingTrip = await CollabTrip.findOne({ shareCode });
    } while (existingTrip);
    
    const collabTrip = new CollabTrip({
      shareCode,
      owner: req.user.id,
      destination,
      days,
      budget,
      attractions: attractions.map(name => ({
        name,
        votes: []
      }))
    });
    
    await collabTrip.save();
    res.json({ shareCode });
  } catch (error) {
    console.error('Error creating collab trip:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/collab/:code - Get trip data by share code (public)
router.get('/:code', async (req, res) => {
  try {
    const collabTrip = await CollabTrip.findOne({ shareCode: req.params.code })
      .populate('owner', 'name email');
    
    if (!collabTrip) {
      return res.status(404).json({ error: 'Trip not found' });
    }
    
    res.json(collabTrip);
  } catch (error) {
    console.error('Error fetching collab trip:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/collab/:code/join - Join as collaborator (no auth)
router.post('/:code/join', async (req, res) => {
  try {
    const { name } = req.body;
    
    if (!name) {
      return res.status(400).json({ error: 'Name is required' });
    }
    
    const collabTrip = await CollabTrip.findOne({ shareCode: req.params.code });
    
    if (!collabTrip) {
      return res.status(404).json({ error: 'Trip not found' });
    }
    
    // Check if already joined
    const existingCollaborator = collabTrip.collaborators.find(
      c => c.name.toLowerCase() === name.toLowerCase()
    );
    
    if (existingCollaborator) {
      return res.json({ message: 'Already joined' });
    }
    
    collabTrip.collaborators.push({ name });
    await collabTrip.save();
    
    res.json({ message: 'Joined successfully' });
  } catch (error) {
    console.error('Error joining collab trip:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/collab/:code/vote - Vote on attraction (no auth)
router.post('/:code/vote', async (req, res) => {
  try {
    const { attractionName, voterName, vote } = req.body;
    
    if (!attractionName || !voterName || !vote || !['up', 'down'].includes(vote)) {
      return res.status(400).json({ error: 'Invalid vote data' });
    }
    
    const collabTrip = await CollabTrip.findOne({ shareCode: req.params.code });
    
    if (!collabTrip) {
      return res.status(404).json({ error: 'Trip not found' });
    }
    
    const attraction = collabTrip.attractions.find(
      a => a.name === attractionName
    );
    
    if (!attraction) {
      return res.status(404).json({ error: 'Attraction not found' });
    }
    
    // Remove existing vote by this user
    attraction.votes = attraction.votes.filter(
      v => v.name !== voterName
    );
    
    // Add new vote
    attraction.votes.push({ name: voterName, vote });
    await collabTrip.save();
    
    res.json({ message: 'Vote recorded' });
  } catch (error) {
    console.error('Error voting on attraction:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/collab/:code/note - Add note to a day (no auth)
router.post('/:code/note', async (req, res) => {
  try {
    const { day, text, author } = req.body;
    
    if (!day || !text || !author) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    if (day < 1 || day > 30) {
      return res.status(400).json({ error: 'Invalid day number' });
    }
    
    const collabTrip = await CollabTrip.findOne({ shareCode: req.params.code });
    
    if (!collabTrip) {
      return res.status(404).json({ error: 'Trip not found' });
    }
    
    collabTrip.notes.push({ day, text, author });
    await collabTrip.save();
    
    res.json({ message: 'Note added successfully' });
  } catch (error) {
    console.error('Error adding note:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
