const TrainStatus = require('../models/TrainStatus');
const AppError = require('./AppError');

const formatPredictionResponse = async (train, predictionResult) => {
  const status = await TrainStatus.findOne({ trainId: train._id })
    .populate('currentStation')
    .populate('nextStation');

  if (!status) {
    throw new AppError('Train status not found', 404);
  }

  const formattedTrain = {
    trainNumber: train.trainNumber,
    trainName: train.trainName,
    source: train.sourceStation ? train.sourceStation.stationName : '',
    destination: train.destinationStation ? train.destinationStation.stationName : ''
  };

  const formattedStatus = {
    currentStation: status.currentStation ? {
      stationCode: status.currentStation.stationCode,
      stationName: status.currentStation.stationName
    } : null,
    nextStation: status.nextStation ? {
      stationCode: status.nextStation.stationCode,
      stationName: status.nextStation.stationName
    } : null,
    currentSpeed: status.currentSpeed,
    currentDelay: status.currentDelay,
    remainingDistance: status.remainingDistance,
    lastUpdated: status.lastUpdated
  };

  const destination = predictionResult.destination ? {
    stationCode: predictionResult.destination.stationCode,
    stationName: predictionResult.destination.stationName,
    scheduledArrival: predictionResult.destination.scheduledArrival,
    predictedArrival: predictionResult.destination.predictedArrival,
    expectedDelay: predictionResult.destination.expectedDelay,
    arrivalStatus: predictionResult.destination.arrivalStatus,
    confidence: predictionResult.destination.confidence,
    confidenceLevel: predictionResult.destination.confidenceLevel
  } : null;

  // Filter out final destination if it's in upcomingStations
  const upcomingStations = (predictionResult.upcomingStations || [])
    .filter(s => !destination || s.stationCode !== destination.stationCode)
    .map(s => ({
      stationCode: s.stationCode,
      stationName: s.stationName,
      sequenceNumber: s.sequenceNumber,
      scheduledArrival: s.scheduledArrival,
      predictedArrival: s.predictedArrival,
      expectedDelay: s.expectedDelay,
      arrivalStatus: s.arrivalStatus,
      confidence: s.confidence,
      confidenceLevel: s.confidenceLevel
    }))
    .sort((a, b) => a.sequenceNumber - b.sequenceNumber);

  const formattedFactors = {
    currentSpeed: predictionResult.factors.currentSpeed,
    effectiveSpeed: predictionResult.factors.effectiveSpeed,
    averageSpeed: predictionResult.factors.averageSpeed,
    historicalAverageSpeed: predictionResult.factors.historicalAverageSpeed,
    currentDelay: predictionResult.factors.currentDelay,
    historicalAverageDelay: predictionResult.factors.historicalAverageDelay,
    remainingDistance: predictionResult.factors.remainingDistance,
    expectedFutureHaltTime: predictionResult.factors.expectedHaltTime ?? predictionResult.factors.expectedFutureHaltTime
  };

  return {
    train: formattedTrain,
    currentStatus: formattedStatus,
    nextStation: predictionResult.nextStation ? {
      stationCode: predictionResult.nextStation.stationCode,
      stationName: predictionResult.nextStation.stationName,
      scheduledArrival: predictionResult.nextStation.scheduledArrival,
      predictedArrival: predictionResult.nextStation.predictedArrival,
      expectedDelay: predictionResult.nextStation.expectedDelay,
      arrivalStatus: predictionResult.nextStation.arrivalStatus,
      confidence: predictionResult.nextStation.confidence,
      confidenceLevel: predictionResult.nextStation.confidenceLevel
    } : null,
    upcomingStations,
    destination,
    delayTrend: predictionResult.delayTrend,
    trendData: predictionResult.trendData,
    delayReasons: predictionResult.delayReasons,
    explanation: predictionResult.explanation,
    factors: formattedFactors,
    confidence: predictionResult.confidence,
    confidenceLevel: predictionResult.confidenceLevel,
    weatherImpact: predictionResult.weatherImpact
  };
};

module.exports = {
  formatPredictionResponse
};
