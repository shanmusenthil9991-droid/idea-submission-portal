const mongoose = require('mongoose');

const selectionSchema = new mongoose.Schema(
  {
    participantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Participant',
      required: true,
      unique: true,
    },
    problemStatementId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ProblemStatement',
      required: true,
      unique: true,
    },
    psNumber: {
      type: Number,
      required: true,
    },
    psCode: {
      type: String,
      required: true,
    },
    psTitle: {
      type: String,
      required: true,
    },
    selectedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    collection: 'Selections',
    timestamps: true,
  }
);

module.exports = mongoose.model('Selection', selectionSchema);
