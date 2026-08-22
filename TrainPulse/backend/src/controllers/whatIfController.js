const mongoose = require('mongoose');
const AppError = require('../utils/AppError');
const whatIfService = require('../services/whatIfService');

const catchAsync = fn => {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
};

exports.getWhatIf = catchAsync(async (req, res, next) => {
  const { trainId, speedChangePercent, additionalDelayMinutes, weatherSeverity } = req.body;

  // 1. Validate trainId is provided and valid
  if (!trainId) {
    return next(new AppError('trainId is required', 400));
  }

  if (!mongoose.Types.ObjectId.isValid(trainId)) {
    return next(new AppError('Invalid train ID', 400));
  }

  // 2. Verify at least one simulation parameter is supplied
  const hasSpeed = speedChangePercent !== undefined;
  const hasDelay = additionalDelayMinutes !== undefined;
  const hasWeather = weatherSeverity !== undefined;

  if (!hasSpeed && !hasDelay && !hasWeather) {
    return next(new AppError('At least one scenario parameter (speedChangePercent, additionalDelayMinutes, or weatherSeverity) must be supplied', 400));
  }

  const scenario = {};

  // 3. Validate speedChangePercent
  if (hasSpeed) {
    const speedVal = Number(speedChangePercent);
    if (isNaN(speedVal)) {
      return next(new AppError('speedChangePercent must be a number', 400));
    }
    if (speedVal < -90) {
      return next(new AppError('speedChangePercent cannot be below -90%', 400));
    }
    if (speedVal > 100) {
      return next(new AppError('speedChangePercent cannot exceed +100%', 400));
    }
    scenario.speedChangePercent = speedVal;
  }

  // 4. Validate additionalDelayMinutes
  if (hasDelay) {
    const delayVal = Number(additionalDelayMinutes);
    if (isNaN(delayVal)) {
      return next(new AppError('additionalDelayMinutes must be a number', 400));
    }
    if (delayVal < 0) {
      return next(new AppError('additionalDelayMinutes cannot be negative', 400));
    }
    if (delayVal > 1440) {
      return next(new AppError('additionalDelayMinutes cannot exceed 1440 minutes (24 hours)', 400));
    }
    scenario.additionalDelayMinutes = delayVal;
  }

  // 5. Validate weatherSeverity
  if (hasWeather) {
    const allowedSeverities = ['CLEAR', 'LOW', 'MODERATE', 'HIGH', 'SEVERE'];
    if (!allowedSeverities.includes(weatherSeverity)) {
      return next(new AppError('weatherSeverity must be one of CLEAR, LOW, MODERATE, HIGH, SEVERE', 400));
    }
    scenario.weatherSeverity = weatherSeverity;
  }

  // 6. Run simulation
  const result = await whatIfService.runWhatIfSimulation(trainId, scenario);
  
  if (!result) {
    return next(new AppError('Train not found', 404));
  }

  res.status(200).json({
    success: true,
    data: result
  });
});
