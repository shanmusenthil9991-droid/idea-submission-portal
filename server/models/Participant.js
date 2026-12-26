const mongoose = require('mongoose');

const participantSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    name: {
      type: String,
      trim: true,
      default: '',
    },
    hasLoggedIn: {
      type: Boolean,
      default: false,
    },
    isCurrentlyLoggedIn: {
      type: Boolean,
      default: false,
    },
    loggedInAt: {
      type: Date,
      default: null,
    },
    loggedOutAt: {
      type: Date,
      default: null,
    },
    otpUsedNumber: {
      type: Number,
      default: null,
    },
    selectionStartedAt: {
      type: Date,
      default: null,
    },
    selectionDeadlineAt: {
      type: Date,
      default: null,
    },
    selectionExpired: {
      type: Boolean,
      default: false,
    },
    selectedAt: {
      type: Date,
      default: null,
    },
    ideaUnlockAt: {
      type: Date,
      default: null,
    },
    ideaSubmissionDeadlineAt: {
      type: Date,
      default: null,
    },
    ideaSubmissionExpired: {
      type: Boolean,
      default: false,
    },
  },
  {
    collection: 'Participants',
    timestamps: true,
  }
);

module.exports = mongoose.model('Participant', participantSchema);
