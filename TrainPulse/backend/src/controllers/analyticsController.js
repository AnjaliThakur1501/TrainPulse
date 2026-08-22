const Train = require('../models/Train');
const Station = require('../models/Station');
const TrainStatus = require('../models/TrainStatus');
const HistoricalPerformance = require('../models/HistoricalPerformance');
const Prediction = require('../models/Prediction');

const catchAsync = fn => {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
};

exports.getDashboardAnalytics = catchAsync(async (req, res, next) => {
  // 1. Overall train and station counts
  const overallTrainCount = await Train.countDocuments();
  const stationCount = await Station.countDocuments();

  // 2. Train Status aggregation metrics
  const statusStats = await TrainStatus.aggregate([
    {
      $group: {
        _id: null,
        avgCurrentDelay: { $avg: '$currentDelay' },
        avgCurrentSpeed: { $avg: '$currentSpeed' },
        totalCount: { $sum: 1 },
        delayedCount: {
          $sum: { $cond: [{ $gt: ['$currentDelay', 2] }, 1, 0] }
        },
        earlyCount: {
          $sum: { $cond: [{ $lt: ['$currentDelay', -2] }, 1, 0] }
        },
        onTimeCount: {
          $sum: { $cond: [{ $and: [{ $lte: ['$currentDelay', 2] }, { $gte: ['$currentDelay', -2] }] }, 1, 0] }
        }
      }
    }
  ]);

  const stats = statusStats[0] || {
    avgCurrentDelay: 0,
    avgCurrentSpeed: 0,
    totalCount: 0,
    delayedCount: 0,
    earlyCount: 0,
    onTimeCount: 0
  };

  const onTimePercentage = stats.totalCount > 0 ? Math.round((stats.onTimeCount / stats.totalCount) * 100) : 100;

  // 3. Historical performance metrics
  const histStats = await HistoricalPerformance.aggregate([
    {
      $group: {
        _id: null,
        avgHistoricalDelay: { $avg: '$delay' }
      }
    }
  ]);
  const avgHistoricalDelay = histStats[0] ? Math.round(histStats[0].avgHistoricalDelay) : 0;

  // 4. Most delayed trains
  const mostDelayedTrains = await TrainStatus.find({})
    .sort({ currentDelay: -1 })
    .limit(5)
    .populate('trainId', 'trainNumber trainName');

  const formattedMostDelayed = mostDelayedTrains.map(s => ({
    trainNumber: s.trainId ? s.trainId.trainNumber : 'N/A',
    trainName: s.trainId ? s.trainId.trainName : 'Unknown',
    currentDelay: s.currentDelay,
    status: s.status
  }));

  // 5. Best performing trains (lowest absolute delay)
  const bestPerformingTrains = await TrainStatus.find({})
    .sort({ currentDelay: 1 }) // early or 0 delay is best
    .limit(5)
    .populate('trainId', 'trainNumber trainName');

  const formattedBestPerforming = bestPerformingTrains.map(s => ({
    trainNumber: s.trainId ? s.trainId.trainNumber : 'N/A',
    trainName: s.trainId ? s.trainId.trainName : 'Unknown',
    currentDelay: s.currentDelay,
    status: s.status
  }));

  // 6. Station-wise delay statistics (average historical delay per station)
  const stationWiseHistoricalStats = await HistoricalPerformance.aggregate([
    {
      $group: {
        _id: '$stationId',
        averageDelay: { $avg: '$delay' },
        runCount: { $sum: 1 }
      }
    },
    {
      $sort: { averageDelay: -1 }
    },
    {
      $limit: 10
    },
    {
      $lookup: {
        from: 'stations',
        localField: '_id',
        foreignField: '_id',
        as: 'stationDetails'
      }
    },
    {
      $unwind: '$stationDetails'
    },
    {
      $project: {
        _id: 0,
        stationCode: '$stationDetails.stationCode',
        stationName: '$stationDetails.stationName',
        city: '$stationDetails.city',
        averageDelay: { $round: ['$averageDelay', 1] },
        runCount: 1
      }
    }
  ]);

  // 7. Prediction metrics (MAE/RMSE counters overall if prediction log table has rows)
  const predictionCount = await Prediction.countDocuments();

  res.status(200).json({
    success: true,
    data: {
      summary: {
        trainCount: overallTrainCount,
        stationCount: stationCount,
        onTimePercentage,
        averageDelay: Math.round(stats.avgCurrentDelay),
        averageSpeed: Math.round(stats.avgCurrentSpeed),
        averageHistoricalDelay: avgHistoricalDelay,
        delayedTrainCount: stats.delayedCount,
        earlyTrainCount: stats.earlyCount,
        activeTrainCount: stats.totalCount
      },
      mostDelayedTrains: formattedMostDelayed,
      bestPerformingTrains: formattedBestPerforming,
      stationWiseHistoricalStats,
      predictionMetrics: {
        loggedPredictionsCount: predictionCount
      }
    }
  });
});
