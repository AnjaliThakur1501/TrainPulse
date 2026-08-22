const HistoricalPerformance = require('../models/HistoricalPerformance');
const Train = require('../models/Train');
const AppError = require('../utils/AppError');

const catchAsync = fn => {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
};

exports.getHistoricalPerformance = catchAsync(async (req, res, next) => {
  const trainId = req.params.id;

  // 1. Verify train exists
  const train = await Train.exists({ _id: trainId });
  if (!train) {
    return next(new AppError('Train not found', 404));
  }

  // 2. Query overall averages
  const overallAverages = await HistoricalPerformance.aggregate([
    { $match: { trainId: new Object(trainId) } },
    {
      $group: {
        _id: null,
        avgDelay: { $avg: '$delay' },
        avgHalt: { $avg: '$haltDuration' },
        avgSpeed: { $avg: '$averageSpeed' },
        totalRuns: { $sum: 1 },
        onTimeCount: {
          $sum: { $cond: [{ $and: [{ $lte: ['$delay', 2] }, { $gte: ['$delay', -2] }] }, 1, 0] }
        }
      }
    }
  ]);

  if (overallAverages.length === 0) {
    return res.status(200).json({
      success: true,
      data: {
        avgDelay: 0,
        avgHalt: 0,
        avgSpeed: 0,
        onTimePercentage: 100,
        stationPerformance: [],
        dayPerformance: [],
        timeOfDayPerformance: []
      }
    });
  }

  const averages = overallAverages[0];
  const onTimePercentage = Math.round((averages.onTimeCount / averages.totalRuns) * 100);

  // 3. Station-wise historical performance
  const stationPerformance = await HistoricalPerformance.aggregate([
    { $match: { trainId: new Object(trainId) } },
    {
      $group: {
        _id: '$stationId',
        averageDelay: { $avg: '$delay' },
        averageHalt: { $avg: '$haltDuration' },
        averageSpeed: { $avg: '$averageSpeed' }
      }
    },
    {
      $lookup: {
        from: 'stations',
        localField: '_id',
        foreignField: '_id',
        as: 'stationDetails'
      }
    },
    { $unwind: '$stationDetails' },
    {
      $project: {
        _id: 0,
        stationCode: '$stationDetails.stationCode',
        stationName: '$stationDetails.stationName',
        averageDelay: { $round: ['$averageDelay', 1] },
        averageHalt: { $round: ['$averageHalt', 1] },
        averageSpeed: { $round: ['$averageSpeed', 1] }
      }
    }
  ]);

  // 4. Day of week performance
  const dayPerformance = await HistoricalPerformance.aggregate([
    { $match: { trainId: new Object(trainId) } },
    {
      $group: {
        _id: '$dayOfWeek',
        averageDelay: { $avg: '$delay' },
        runCount: { $sum: 1 }
      }
    },
    {
      $project: {
        _id: 0,
        dayOfWeek: '$_id',
        averageDelay: { $round: ['$averageDelay', 1] },
        runCount: 1
      }
    }
  ]);

  // 5. Time of day performance
  const timeOfDayPerformance = await HistoricalPerformance.aggregate([
    { $match: { trainId: new Object(trainId) } },
    {
      $group: {
        _id: '$timeOfDay',
        averageDelay: { $avg: '$delay' },
        runCount: { $sum: 1 }
      }
    },
    {
      $project: {
        _id: 0,
        timeOfDay: '$_id',
        averageDelay: { $round: ['$averageDelay', 1] },
        runCount: 1
      }
    }
  ]);

  res.status(200).json({
    success: true,
    data: {
      avgDelay: Math.round(averages.avgDelay),
      avgHalt: Math.round(averages.avgHalt),
      avgSpeed: Math.round(averages.avgSpeed),
      onTimePercentage,
      stationPerformance,
      dayPerformance,
      timeOfDayPerformance
    }
  });
});
