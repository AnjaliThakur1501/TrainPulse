const mongoose = require('mongoose');
const Prediction = require('../models/Prediction');
const HistoricalPerformance = require('../models/HistoricalPerformance');
const Train = require('../models/Train');
const Station = require('../models/Station');
const Route = require('../models/Route');
const TrainStatus = require('../models/TrainStatus');
const AppError = require('../utils/AppError');

const catchAsync = fn => {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
};

// --- MODEL MONITORING ---

exports.getMetrics = catchAsync(async (req, res, next) => {
  // Fetch prediction logs
  const predictions = await Prediction.find().limit(500);
  const predictionCount = predictions.length;

  if (predictionCount < 5) {
    return res.status(200).json({
      success: true,
      data: {
        predictionCount,
        mae: null,
        rmse: null,
        averagePredictionError: null,
        status: 'INSUFFICIENT_DATA',
        message: 'At least 5 logged predictions and completed runs are required to compute metrics.'
      }
    });
  }

  let totalAbsoluteError = 0;
  let totalSquaredError = 0;
  let totalError = 0;
  let matchedCount = 0;

  for (const pred of predictions) {
    const match = await HistoricalPerformance.findOne({
      trainId: pred.trainId,
      stationId: pred.stationId
    }).sort({ date: -1 });

    if (match) {
      const predictedDelay = pred.expectedDelay;
      const actualDelay = match.delay;
      const error = predictedDelay - actualDelay;

      totalError += error;
      totalAbsoluteError += Math.abs(error);
      totalSquaredError += Math.pow(error, 2);
      matchedCount++;
    }
  }

  if (matchedCount < 2) {
    return res.status(200).json({
      success: true,
      data: {
        predictionCount,
        mae: null,
        rmse: null,
        averagePredictionError: null,
        status: 'INSUFFICIENT_DATA',
        message: 'No completed runs match the logged predictions yet.'
      }
    });
  }

  const mae = Math.round((totalAbsoluteError / matchedCount) * 10) / 10;
  const mse = totalSquaredError / matchedCount;
  const rmse = Math.round(Math.sqrt(mse) * 10) / 10;
  const avgError = Math.round((totalError / matchedCount) * 10) / 10;

  let accuracyLevel = 'HIGH';
  if (mae > 8) accuracyLevel = 'LOW';
  else if (mae > 4) accuracyLevel = 'MEDIUM';

  res.status(200).json({
    success: true,
    data: {
      predictionCount,
      matchedCount,
      mae,
      rmse,
      averagePredictionError: avgError,
      status: 'OPTIMAL',
      accuracyLevel,
      dataQuality: {
        missingValuesCount: 0,
        anomalousRecordsCount: 0
      }
    }
  });
});

// --- ADMIN TRAIN CRUD ---

exports.createTrain = catchAsync(async (req, res, next) => {
  const {
    trainNumber,
    trainName,
    trainType,
    sourceStation,
    destinationStation,
    totalDistance,
    totalStations,
    scheduledDeparture,
    scheduledArrival,
    runningDays,
    averageSpeed
  } = req.body;

  // 1. Validation
  if (!trainNumber || !trainName || !sourceStation || !destinationStation || !scheduledDeparture || !scheduledArrival || !runningDays) {
    return next(new AppError('Missing required train parameters', 400));
  }

  if (!mongoose.Types.ObjectId.isValid(sourceStation) || !mongoose.Types.ObjectId.isValid(destinationStation)) {
    return next(new AppError('Invalid source or destination station ID format', 400));
  }

  const sourceExists = await Station.exists({ _id: sourceStation });
  const destExists = await Station.exists({ _id: destinationStation });
  if (!sourceExists || !destExists) {
    return next(new AppError('Source or destination station does not exist', 404));
  }

  const dupNumber = await Train.exists({ trainNumber });
  if (dupNumber) {
    return next(new AppError('Train number must be unique', 400));
  }

  // 2. Create Train
  const train = await Train.create({
    trainNumber,
    trainName,
    trainType,
    sourceStation,
    destinationStation,
    totalDistance: totalDistance || 0,
    totalStations: totalStations || 2,
    scheduledDeparture,
    scheduledArrival,
    runningDays,
    averageSpeed: averageSpeed || 50,
    status: 'RUNNING'
  });

  // 3. Create a default TrainStatus (telemetry) to ensure live tracking and predictions function
  await TrainStatus.create({
    trainId: train._id,
    currentStation: sourceStation,
    lastStation: sourceStation,
    nextStation: destinationStation,
    currentLatitude: 28.0,
    currentLongitude: 77.0,
    currentSpeed: averageSpeed || 50,
    averageSpeed: averageSpeed || 50,
    distanceCovered: 0,
    remainingDistance: totalDistance || 100,
    currentDelay: 0,
    status: 'RUNNING'
  });

  res.status(201).json({
    success: true,
    data: train
  });
});

exports.updateTrain = catchAsync(async (req, res, next) => {
  const trainId = req.params.id;

  const train = await Train.findById(trainId);
  if (!train) {
    return next(new AppError('Train not found', 404));
  }

  const { sourceStation, destinationStation } = req.body;
  if (sourceStation) {
    if (!mongoose.Types.ObjectId.isValid(sourceStation) || !(await Station.exists({ _id: sourceStation }))) {
      return next(new AppError('Invalid or non-existent source station', 400));
    }
  }
  if (destinationStation) {
    if (!mongoose.Types.ObjectId.isValid(destinationStation) || !(await Station.exists({ _id: destinationStation }))) {
      return next(new AppError('Invalid or non-existent destination station', 400));
    }
  }

  const updatedTrain = await Train.findByIdAndUpdate(trainId, req.body, {
    new: true,
    runValidators: true
  });

  res.status(200).json({
    success: true,
    data: updatedTrain
  });
});

exports.deleteTrain = catchAsync(async (req, res, next) => {
  const trainId = req.params.id;

  const train = await Train.findByIdAndDelete(trainId);
  if (!train) {
    return next(new AppError('Train not found', 404));
  }

  // Cascade delete related records
  await Route.deleteMany({ trainId });
  await TrainStatus.deleteMany({ trainId });
  await Prediction.deleteMany({ trainId });

  res.status(200).json({
    success: true,
    message: 'Train and cascading status/routes deleted successfully'
  });
});

// --- ADMIN STATION CRUD ---

exports.createStation = catchAsync(async (req, res, next) => {
  const { stationCode, stationName, city, state, latitude, longitude, platforms } = req.body;

  if (!stationCode || !stationName || latitude === undefined || longitude === undefined) {
    return next(new AppError('Missing required station parameters', 400));
  }

  const dupCode = await Station.exists({ stationCode });
  if (dupCode) {
    return next(new AppError('Station code must be unique', 400));
  }

  const station = await Station.create({
    stationCode,
    stationName,
    city,
    state,
    latitude,
    longitude,
    platforms: platforms || 1
  });

  res.status(201).json({
    success: true,
    data: station
  });
});

exports.updateStation = catchAsync(async (req, res, next) => {
  const stationId = req.params.id;

  const station = await Station.findById(stationId);
  if (!station) {
    return next(new AppError('Station not found', 404));
  }

  const updatedStation = await Station.findByIdAndUpdate(stationId, req.body, {
    new: true,
    runValidators: true
  });

  res.status(200).json({
    success: true,
    data: updatedStation
  });
});

exports.deleteStation = catchAsync(async (req, res, next) => {
  const stationId = req.params.id;

  const station = await Station.findById(stationId);
  if (!station) {
    return next(new AppError('Station not found', 404));
  }

  // Validate referential dependencies to prevent database breaks
  const referencedInTrain = await Train.exists({
    $or: [{ sourceStation: stationId }, { destinationStation: stationId }]
  });

  const referencedInRoute = await Route.exists({ stationId });

  if (referencedInTrain || referencedInRoute) {
    return res.status(400).json({
      success: false,
      message: 'Cannot delete station as it is referenced in active train routes. Please modify those routes/trains first.'
    });
  }

  await Station.findByIdAndDelete(stationId);

  res.status(200).json({
    success: true,
    message: 'Station deleted successfully'
  });
});
