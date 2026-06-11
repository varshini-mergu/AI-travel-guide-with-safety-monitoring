const mongoose = require('mongoose');

const CollabTripSchema = new mongoose.Schema({
  shareCode: {
    type: String,
    required: true,
    unique: true,
    length: 8
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  destination: {
    type: String,
    required: true
  },
  days: {
    type: Number,
    required: true
  },
  budget: {
    type: Number,
    required: true
  },
  attractions: [{
    name: {
      type: String,
      required: true
    },
    votes: [{
      name: {
        type: String,
        required: true
      },
      vote: {
        type: String,
        enum: ['up', 'down'],
        required: true
      }
    }]
  }],
  notes: [{
    day: {
      type: Number,
      required: true
    },
    text: {
      type: String,
      required: true
    },
    author: {
      type: String,
      required: true
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  collaborators: [{
    name: {
      type: String,
      required: true
    },
    joinedAt: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true
});

// Generate random 8-character share code
CollabTripSchema.statics.generateShareCode = function() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};

module.exports = mongoose.model('CollabTrip', CollabTripSchema);
