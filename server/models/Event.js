const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      default: 'Full Stack Software Development Community - Idea Submission Event',
      trim: true,
    },
    status: {
      type: String,
      enum: ['not_started', 'active', 'paused', 'ended'],
      default: 'not_started',
    },
    startedAt: {
      type: Date,
      default: null,
    },
    pausedAt: {
      type: Date,
      default: null,
    },
    endedAt: {
      type: Date,
      default: null,
    },
    otpGenerationCount: {
      type: Number,
      default: 0,
      min: 0,
      max: 10,
    },
    ideasReleased: {
      type: Boolean,
      default: false,
    },
  },
  {
    collection: 'Events',
    timestamps: true,
  }
);

module.exports = mongoose.model('Event', eventSchema);
