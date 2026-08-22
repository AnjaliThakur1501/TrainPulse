const mongoose = require('mongoose');

const trainStatusSchema = new mongoose.Schema(
  {
    trainId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Train',
      required: [true, 'Train reference is required'],
      unique: true // Ensures only one status document per train
    },
    currentStation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Station'
    },
    lastStation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Station'
    },
    nextStation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Station'
    },
    currentLatitude: {
      type: Number,
      min: [-90, 'Latitude must be between -90 and 90'],
      max: [90, 'Latitude must be between -90 and 90']
    },
    currentLongitude: {
      type: Number,
      min: [-180, 'Longitude must be between -180 and 180'],
      max: [180, 'Longitude must be between -180 and 180']
    },
    currentSpeed: {
      type: Number,
      min: [0, 'Speed cannot be negative'],
      default: 0
    },
    averageSpeed: {
      type: Number,
      min: [0, 'Average speed cannot be negative'],
      default: 0
    },
    distanceCovered: {
      type: Number,
      min: [0, 'Distance covered cannot be negative'],
      default: 0
    },
    remainingDistance: {
      type: Number,
      min: [0, 'Remaining distance cannot be negative'],
      default: 0
    },
    currentDelay: {
      type: Number,
      default: 0 // Delay in minutes; can be negative for early trains
    },
    status: {
      type: String,
      enum: {
        values: ['RUNNING', 'AT_STATION', 'DELAYED', 'APPROACHING', 'ARRIVED'],
        message: 'Status must be RUNNING, AT_STATION, DELAYED, APPROACHING, or ARRIVED'
      },
      default: 'RUNNING'
    },
    lastUpdated: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

// Index status for quick query/filtering of delayed/running trains
trainStatusSchema.index({ status: 1 });

const TrainStatus = mongoose.model('TrainStatus', trainStatusSchema);

module.exports = TrainStatus;
