const mongoose = require('mongoose');

const predictionSchema = new mongoose.Schema(
  {
    trainId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Train',
      required: [true, 'Train reference is required']
    },
    stationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Station',
      required: [true, 'Station reference is required']
    },
    predictionTime: {
      type: Date,
      default: Date.now
    },
    scheduledETA: {
      type: Date,
      required: [true, 'Scheduled ETA is required']
    },
    predictedETA: {
      type: Date,
      required: [true, 'Predicted ETA is required']
    },
    expectedDelay: {
      type: Number,
      default: 0 // in minutes; can be negative (early)
    },
    confidenceScore: {
      type: Number,
      required: [true, 'Confidence score is required'],
      min: [0, 'Confidence score must be at least 0'],
      max: [100, 'Confidence score cannot exceed 100']
    },
    confidenceLevel: {
      type: String,
      required: [true, 'Confidence level is required'],
      enum: {
        values: ['HIGH', 'MEDIUM', 'LOW'],
        message: 'Confidence level must be HIGH, MEDIUM, or LOW'
      }
    },
    delayTrend: {
      type: String,
      enum: {
        values: ['INCREASING', 'STABLE', 'DECREASING'],
        message: 'Delay trend must be INCREASING, STABLE, or DECREASING'
      },
      default: 'STABLE'
    },
    predictionFactors: [
      {
        type: String,
        trim: true
      }
    ],
    explanation: {
      type: String,
      trim: true
    },
    modelVersion: {
      type: String,
      trim: true
    }
  },
  {
    timestamps: true
  }
);

// Compound index to query the latest predictions for a train at a specific station
predictionSchema.index({ trainId: 1, stationId: 1, predictionTime: -1 });

const Prediction = mongoose.model('Prediction', predictionSchema);

module.exports = Prediction;
