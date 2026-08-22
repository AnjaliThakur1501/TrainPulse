const mongoose = require('mongoose');

const stationSchema = new mongoose.Schema(
  {
    stationCode: {
      type: String,
      required: [true, 'Station code is required'],
      unique: true,
      uppercase: true,
      trim: true
    },
    stationName: {
      type: String,
      required: [true, 'Station name is required'],
      trim: true
    },
    city: {
      type: String,
      trim: true
    },
    state: {
      type: String,
      trim: true
    },
    latitude: {
      type: Number,
      required: [true, 'Latitude is required for geo mapping'],
      min: [-90, 'Latitude must be between -90 and 90'],
      max: [90, 'Latitude must be between -90 and 90']
    },
    longitude: {
      type: Number,
      required: [true, 'Longitude is required for geo mapping'],
      min: [-180, 'Longitude must be between -180 and 180'],
      max: [180, 'Longitude must be between -180 and 180']
    },
    platforms: {
      type: Number,
      min: [0, 'Number of platforms cannot be negative'],
      default: 1
    }
  },
  {
    timestamps: true
  }
);

const Station = mongoose.model('Station', stationSchema);

module.exports = Station;
