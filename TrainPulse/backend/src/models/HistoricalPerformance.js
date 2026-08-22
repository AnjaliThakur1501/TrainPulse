const mongoose = require('mongoose');

const historicalPerformanceSchema = new mongoose.Schema(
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
    date: {
      type: Date,
      required: [true, 'Performance record date is required']
    },
    scheduledArrival: {
      type: String,
      required: [true, 'Scheduled arrival is required']
    },
    actualArrival: {
      type: String,
      required: [true, 'Actual arrival is required']
    },
    delay: {
      type: Number,
      required: [true, 'Delay value is required'] // Delay in minutes; can be negative (early)
    },
    haltDuration: {
      type: Number,
      min: [0, 'Halt duration cannot be negative'],
      default: 0
    },
    averageSpeed: {
      type: Number,
      min: [0, 'Average speed cannot be negative']
    },
    dayOfWeek: {
      type: String,
      trim: true
    },
    timeOfDay: {
      type: String,
      trim: true
    }
  },
  {
    timestamps: true
  }
);

// Compound index for querying a train's past performance at a specific station chronologically
historicalPerformanceSchema.index({ trainId: 1, stationId: 1, date: -1 });

const HistoricalPerformance = mongoose.model('HistoricalPerformance', historicalPerformanceSchema);

module.exports = HistoricalPerformance;
