const mongoose = require('mongoose');

const trainSchema = new mongoose.Schema(
  {
    trainNumber: {
      type: String,
      required: [true, 'Train number is required'],
      unique: true,
      trim: true
    },
    trainName: {
      type: String,
      required: [true, 'Train name is required'],
      trim: true
    },
    trainType: {
      type: String,
      trim: true
    },
    sourceStation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Station',
      required: [true, 'Source station is required']
    },
    destinationStation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Station',
      required: [true, 'Destination station is required']
    },
    totalDistance: {
      type: Number,
      min: [0, 'Distance cannot be negative']
    },
    totalStations: {
      type: Number,
      min: [0, 'Total stations cannot be negative']
    },
    scheduledDeparture: {
      type: String,
      required: [true, 'Scheduled departure time is required']
    },
    scheduledArrival: {
      type: String,
      required: [true, 'Scheduled arrival time is required']
    },
    runningDays: [
      {
        type: String,
        trim: true
      }
    ],
    route: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Station'
      }
    ],
    averageSpeed: {
      type: Number,
      min: [0, 'Average speed cannot be negative']
    },
    status: {
      type: String,
      enum: {
        values: ['ON_TIME', 'DELAYED', 'EARLY', 'CANCELLED', 'COMPLETED', 'RUNNING'],
        message: 'Status must be ON_TIME, DELAYED, EARLY, CANCELLED, COMPLETED, or RUNNING'
      },
      default: 'ON_TIME'
    }
  },
  {
    timestamps: true
  }
);

const Train = mongoose.model('Train', trainSchema);

module.exports = Train;
