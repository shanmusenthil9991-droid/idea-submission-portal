const mongoose = require('mongoose');

const otpGenerationSchema = new mongoose.Schema(
  {
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
    },
    generationNumber: {
      type: Number,
      required: true,
      min: 1,
      max: 10,
    },
    otpHash: {
      type: String,
      required: true,
    },
    otpEncrypted: {
      type: String,
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    generatedAt: {
      type: Date,
      default: Date.now,
    },
    cooldownEndsAt: {
      type: Date,
      required: true,
    },
  },
  {
    collection: 'OTPGenerations',
    timestamps: true,
  }
);

otpGenerationSchema.index({ eventId: 1, generationNumber: 1 }, { unique: true });

module.exports = mongoose.model('OTPGeneration', otpGenerationSchema);
