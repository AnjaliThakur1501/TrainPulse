const mongoose = require('mongoose');

const routeSchema = new mongoose.Schema(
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
    sequenceNumber: {
      type: Number,
      required: [true, 'Sequence number is required'],
      min: [1, 'Sequence number must be at least 1']
    },
    scheduledArrival: {
      type: String,
      required: [true, 'Scheduled arrival is required']
    },
    scheduledDeparture: {
      type: String,
      required: [true, 'Scheduled departure is required']
    },
    haltDuration: {
      type: Number,
      min: [0, 'Halt duration cannot be negative'],
      default: 0 // in minutes
    },
    distanceFromSource: {
      type: Number,
      min: [0, 'Distance from source cannot be negative'],
      default: 0 // in km
    }
  },
  {
    timestamps: true
  }
);

// Compound unique index for trainId + sequenceNumber
routeSchema.index({ trainId: 1, sequenceNumber: 1 }, { unique: true });

// Useful index for querying trains halting at a specific station
routeSchema.index({ stationId: 1 });

const Route = mongoose.model('Route', routeSchema);

module.exports = Route;
