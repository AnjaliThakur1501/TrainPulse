const mongoose = require('mongoose');
const Train = require('../models/Train');
const Station = require('../models/Station');
const Route = require('../models/Route');
const AppError = require('../utils/AppError');
const predictionService = require('../services/predictionService');
const { formatPredictionResponse } = require('../utils/predictionFormatter');

// helper async wrapper to avoid repetitive try-catch blocks
const catchAsync = fn => {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
};

// POST /api/prediction
exports.getPrediction = catchAsync(async (req, res, next) => {
  const { trainId, targetStationId } = req.body;

  // 1. Validate trainId
  if (!trainId) {
    return next(new AppError('trainId is required', 400));
  }

  if (!mongoose.Types.ObjectId.isValid(trainId)) {
    return next(new AppError('Invalid train ID', 400));
  }

  // 2. Verify train exists
  const train = await Train.findById(trainId)
    .populate('sourceStation')
    .populate('destinationStation');
  if (!train) {
    return next(new AppError('Train not found', 404));
  }

  // 3. Call predictionService
  const predictionResult = await predictionService.predictTrainETA(trainId);

  // 4. Handle targetStationId logic if provided
  if (targetStationId) {
    // Validate targetStationId ObjectId
    if (!mongoose.Types.ObjectId.isValid(targetStationId)) {
      return next(new AppError('Invalid target station ID', 400));
    }

    // Verify station exists
    const station = await Station.findById(targetStationId);
    if (!station) {
      return next(new AppError('Station not found', 404));
    }

    // Verify station belongs to the selected train route
    const route = await Route.findOne({ trainId: train._id, stationId: targetStationId });
    if (!route) {
      return res.status(400).json({
        success: false,
        message: 'Station is not part of this train route'
      });
    }

    // Verify station is upcoming (must be in predictionResult.upcomingStations)
    const targetPrediction = (predictionResult.upcomingStations || []).find(
      s => s.stationCode === station.stationCode
    );

    if (!targetPrediction) {
      return next(new AppError('Station has already been passed', 400));
    }

    // Return its predicted ETA
    return res.status(200).json({
      success: true,
      data: {
        stationCode: targetPrediction.stationCode,
        stationName: targetPrediction.stationName,
        scheduledArrival: targetPrediction.scheduledArrival,
        predictedArrival: targetPrediction.predictedArrival,
        expectedDelay: targetPrediction.expectedDelay,
        arrivalStatus: targetPrediction.arrivalStatus,
        confidence: targetPrediction.confidence,
        confidenceLevel: targetPrediction.confidenceLevel
      }
    });
  }

  // 5. If targetStationId is not provided, return the complete prediction
  const data = await formatPredictionResponse(train, predictionResult);

  res.status(200).json({
    success: true,
    data
  });
});
