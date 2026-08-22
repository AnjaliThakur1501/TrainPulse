const mongoose = require('mongoose');
const Train = require('../models/Train');
const Station = require('../models/Station');
const Route = require('../models/Route');
const TrainStatus = require('../models/TrainStatus');
const Prediction = require('../models/Prediction');
const AppError = require('../utils/AppError');
const predictionService = require('../services/predictionService');
const notificationService = require('../services/notificationService');
const { formatPredictionResponse } = require('../utils/predictionFormatter');

// helper async wrapper to avoid repetitive try-catch blocks (standard controller practice)
const catchAsync = fn => {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
};

// GET /api/trains
exports.getTrains = catchAsync(async (req, res, next) => {
  const { trainNumber, trainName, source, destination, trainType, journeyDate } = req.query;
  const filter = {};

  if (trainNumber) {
    filter.trainNumber = trainNumber;
  }

  if (trainName) {
    filter.trainName = { $regex: trainName, $options: 'i' };
  }

  if (trainType) {
    filter.trainType = { $regex: trainType, $options: 'i' };
  }

  // Journey Date Filter
  if (journeyDate) {
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(journeyDate)) {
      return next(new AppError('Invalid date format. Please use YYYY-MM-DD.', 400));
    }
    const parsedDate = new Date(journeyDate);
    if (isNaN(parsedDate.getTime())) {
      return next(new AppError('Invalid date value.', 400));
    }

    const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayOfWeek = daysOfWeek[parsedDate.getDay()];
    filter.runningDays = dayOfWeek;
  }

  // Resolve source stations from name/code to ObjectIds
  if (source) {
    const sourceStations = await Station.find({
      $or: [
        { stationName: { $regex: source, $options: 'i' } },
        { stationCode: { $regex: source, $options: 'i' } }
      ]
    });
    filter.sourceStation = { $in: sourceStations.map(s => s._id) };
  }

  // Resolve destination stations from name/code to ObjectIds
  if (destination) {
    const destStations = await Station.find({
      $or: [
        { stationName: { $regex: destination, $options: 'i' } },
        { stationCode: { $regex: destination, $options: 'i' } }
      ]
    });
    filter.destinationStation = { $in: destStations.map(s => s._id) };
  }

  // Execute query and populate station references
  const trains = await Train.find(filter)
    .populate('sourceStation', 'stationCode stationName city state latitude longitude platforms')
    .populate('destinationStation', 'stationCode stationName city state latitude longitude platforms');

  res.status(200).json({
    success: true,
    results: trains.length,
    data: trains
  });
});

// GET /api/trains/:id
exports.getTrainById = catchAsync(async (req, res, next) => {
  const train = await Train.findById(req.params.id)
    .populate('sourceStation')
    .populate('destinationStation')
    .populate('route');

  if (!train) {
    return next(new AppError('Train not found', 404));
  }

  res.status(200).json({
    success: true,
    data: train
  });
});

// GET /api/trains/:id/route
exports.getTrainRoute = catchAsync(async (req, res, next) => {
  // First verify the train exists
  const trainExists = await Train.exists({ _id: req.params.id });
  if (!trainExists) {
    return next(new AppError('Train not found', 404));
  }

  // Get complete route details ordered by sequenceNumber ASC
  const routes = await Route.find({ trainId: req.params.id })
    .populate('stationId')
    .sort({ sequenceNumber: 1 });

  // Map route details to the required flattened structure
  const formattedRoute = routes.map(r => {
    const station = r.stationId;
    return {
      stationCode: station ? station.stationCode : null,
      stationName: station ? station.stationName : null,
      city: station ? station.city : null,
      state: station ? station.state : null,
      latitude: station ? station.latitude : null,
      longitude: station ? station.longitude : null,
      sequenceNumber: r.sequenceNumber,
      scheduledArrival: r.scheduledArrival,
      scheduledDeparture: r.scheduledDeparture,
      haltDuration: r.haltDuration,
      distanceFromSource: r.distanceFromSource
    };
  });

  res.status(200).json({
    success: true,
    data: formattedRoute
  });
});

// GET /api/trains/:id/status
exports.getTrainStatus = catchAsync(async (req, res, next) => {
  // First verify the train exists
  const trainExists = await Train.exists({ _id: req.params.id });
  if (!trainExists) {
    return next(new AppError('Train not found', 404));
  }

  // Retrieve current status and populate station details
  const status = await TrainStatus.findOne({ trainId: req.params.id })
    .populate('currentStation', 'stationCode stationName city state latitude longitude')
    .populate('lastStation', 'stationCode stationName city state latitude longitude')
    .populate('nextStation', 'stationCode stationName city state latitude longitude');

  if (!status) {
    return next(new AppError('Train status not found', 404));
  }

  res.status(200).json({
    success: true,
    data: status
  });
});

// GET /api/trains/:id/eta
exports.getTrainETA = catchAsync(async (req, res, next) => {
  const trainId = req.params.id;

  // 1. Validate train ObjectId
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

  // 4. Format and return prediction result
  const data = await formatPredictionResponse(train, predictionResult);

  // 5. Log prediction results to database for model accuracy monitoring
  if (predictionResult.upcomingStations) {
    for (const stationPred of predictionResult.upcomingStations) {
      const station = await Station.findOne({ stationCode: stationPred.stationCode });
      if (station) {
        await Prediction.create({
          trainId: train._id,
          stationId: station._id,
          scheduledETA: stationPred.scheduledArrival,
          predictedETA: stationPred.predictedArrival,
          expectedDelay: stationPred.expectedDelay,
          confidenceScore: stationPred.confidence,
          confidenceLevel: stationPred.confidenceLevel,
          delayTrend: predictionResult.delayTrend,
          predictionFactors: predictionResult.delayReasons,
          explanation: predictionResult.explanation,
          modelVersion: '1.0.0'
        });
      }
    }
  }

  // 6. Trigger notifications in background
  const status = await TrainStatus.findOne({ trainId: train._id });
  if (status) {
    notificationService.triggerNotifications(train, status, predictionResult);
  }

  res.status(200).json({
    success: true,
    data
  });
});

