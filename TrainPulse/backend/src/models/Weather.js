const mongoose = require('mongoose');

const weatherSchema = new mongoose.Schema(
  {
    stationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Station',
      required: [true, 'Station reference is required']
    },
    temperature: {
      type: Number
    },
    rainfall: {
      type: Number,
      min: [0, 'Rainfall cannot be negative'],
      default: 0
    },
    fog: {
      type: Boolean,
      default: false
    },
    visibility: {
      type: Number,
      min: [0, 'Visibility cannot be negative'] // e.g. in meters
    },
    severity: {
      type: String,
      enum: {
        values: ['NORMAL', 'LOW', 'MODERATE', 'HIGH', 'SEVERE'],
        message: 'Severity must be NORMAL, LOW, MODERATE, HIGH, or SEVERE'
      },
      default: 'NORMAL'
    },
    weatherDelayProbability: {
      type: Number,
      min: [0, 'Probability must be at least 0'],
      max: [100, 'Probability cannot exceed 100'],
      default: 0
    },
    impactOnETA: {
      type: Number,
      default: 0 // estimated weather-induced delay in minutes
    },
    timestamp: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

// Compound index to retrieve the latest weather records chronologically for a station
weatherSchema.index({ stationId: 1, timestamp: -1 });

const Weather = mongoose.model('Weather', weatherSchema);

module.exports = Weather;
