const mongoose = require('mongoose');

const problemStatementSchema = new mongoose.Schema(
  {
    psNumber: {
      type: Number,
      required: true,
      unique: true,
      min: 1,
      max: 30,
    },
    psCode: {
      type: String,
      required: true,
      unique: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    solutionGuidance: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    collection: 'ProblemStatements',
    timestamps: true,
  }
);

module.exports = mongoose.model('ProblemStatement', problemStatementSchema);
