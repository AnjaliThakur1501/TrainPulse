const Station = require('../models/Station');
const AppError = require('../utils/AppError');

const catchAsync = fn => {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
};

// GET /api/stations
exports.getStations = catchAsync(async (req, res, next) => {
  const { stationCode, stationName, city, state } = req.query;
  const filter = {};

  if (stationCode) {
    filter.stationCode = { $regex: stationCode, $options: 'i' };
  }

  if (stationName) {
    filter.stationName = { $regex: stationName, $options: 'i' };
  }

  if (city) {
    filter.city = { $regex: city, $options: 'i' };
  }

  if (state) {
    filter.state = { $regex: state, $options: 'i' };
  }

  const stations = await Station.find(filter);

  res.status(200).json({
    success: true,
    results: stations.length,
    data: stations
  });
});

// GET /api/stations/:id
exports.getStationById = catchAsync(async (req, res, next) => {
  const station = await Station.findById(req.params.id);

  if (!station) {
    return next(new AppError('Station not found', 404));
  }

  res.status(200).json({
    success: true,
    data: station
  });
});
