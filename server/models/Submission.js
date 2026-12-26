const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema(
  {
    participantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Participant',
      required: true,
      unique: true,
    },
    selectionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Selection',
      required: true,
    },
    problemStatementId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ProblemStatement',
      required: true,
    },
    ideaTitle: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    problemUnderstanding: {
      type: String,
      required: true,
      trim: true,
    },
    proposedSolution: {
      type: String,
      required: true,
      trim: true,
    },
    keyFeatures: {
      type: String,
      required: true,
      trim: true,
    },
    expectedImpact: {
      type: String,
      required: true,
      trim: true,
    },
    techStack: {
      type: String,
      trim: true,
      default: '',
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    collection: 'Submissions',
    timestamps: true,
  }
);

module.exports = mongoose.model('Submission', submissionSchema);
