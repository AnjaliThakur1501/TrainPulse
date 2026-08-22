const HistoricalPerformance = require('../models/HistoricalPerformance');
const TrainStatus = require('../models/TrainStatus');
const Train = require('../models/Train');
const AppError = require('../utils/AppError');

const catchAsync = fn => {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
};

exports.getSpeedAnalysis = catchAsync(async (req, res, next) => {
  const trainId = req.params.id;

  // 1. Verify train exists
  const train = await Train.findById(trainId);
  if (!train) {
    return next(new AppError('Train not found', 404));
  }

  // 2. Fetch current live status speed
  const status = await TrainStatus.findOne({ trainId });

  // 3. Fetch historical performance speeds
  const history = await HistoricalPerformance.find({ trainId }).sort({ date: 1 });

  if (history.length === 0) {
    return res.status(200).json({
      success: true,
      data: {
        train: {
          trainNumber: train.trainNumber,
          trainName: train.trainName
        },
        currentSpeed: status ? status.currentSpeed : 0,
        averageSpeed: train.averageSpeed || 50,
        minSpeed: 0,
        maxSpeed: 0,
        speedVariation: 0,
        speedTrend: 'STABLE',
        speedHistory: []
      }
    });
  }

  const speeds = history
    .map(h => h.averageSpeed)
    .filter(s => s !== undefined && s > 0);

  const maxSpeed = speeds.length > 0 ? Math.max(...speeds) : 0;
  const minSpeed = speeds.length > 0 ? Math.min(...speeds) : 0;
  
  // Calculate average
  const totalSpeed = speeds.reduce((sum, s) => sum + s, 0);
  const avgSpeed = speeds.length > 0 ? Math.round(totalSpeed / speeds.length) : train.averageSpeed || 50;

  // Calculate standard deviation (variation)
  let variance = 0;
  if (speeds.length > 1) {
    const mean = totalSpeed / speeds.length;
    const diffSquares = speeds.map(s => Math.pow(s - mean, 2));
    variance = diffSquares.reduce((sum, d) => sum + d, 0) / speeds.length;
  }
  const standardDeviation = Math.round(Math.sqrt(variance));

  // Determine speed trend (compare average of last 3 records to older ones)
  let speedTrend = 'STABLE';
  if (speeds.length >= 4) {
    const lastThree = speeds.slice(-3);
    const prevSpeeds = speeds.slice(0, -3);
    const avgLastThree = lastThree.reduce((sum, s) => sum + s, 0) / 3;
    const avgPrev = prevSpeeds.reduce((sum, s) => sum + s, 0) / prevSpeeds.length;

    if (avgLastThree > avgPrev + 5) speedTrend = 'INCREASING';
    else if (avgLastThree < avgPrev - 5) speedTrend = 'DECREASING';
  }

  // Format speed history timeline
  const speedHistory = history.map(h => ({
    date: h.date,
    averageSpeed: h.averageSpeed,
    delay: h.delay,
    stationId: h.stationId
  }));

  res.status(200).json({
    success: true,
    data: {
      train: {
        trainNumber: train.trainNumber,
        trainName: train.trainName
      },
      currentSpeed: status ? status.currentSpeed : 0,
      scheduledAverageSpeed: train.averageSpeed,
      calculatedAverageSpeed: avgSpeed,
      minSpeed,
      maxSpeed,
      speedVariation: standardDeviation,
      speedTrend,
      speedHistory
    }
  });
});
