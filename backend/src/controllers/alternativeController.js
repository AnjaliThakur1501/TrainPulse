const Train = require('../models/Train');
const Route = require('../models/Route');
const predictionService = require('../services/predictionService');
const { formatPredictionResponse } = require('../utils/predictionFormatter');
const AppError = require('../utils/AppError');

const catchAsync = fn => {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
};

exports.getAlternatives = catchAsync(async (req, res, next) => {
  const trainId = req.params.id;

  // 1. Fetch selected train
  const selectedTrain = await Train.findById(trainId)
    .populate('sourceStation')
    .populate('destinationStation');

  if (!selectedTrain) {
    return next(new AppError('Train not found', 404));
  }

  // 2. Fetch selected train's baseline ETA
  let selectedPrediction;
  try {
    const rawPred = await predictionService.predictTrainETA(trainId);
    selectedPrediction = await formatPredictionResponse(selectedTrain, rawPred);
  } catch (err) {
    return next(new AppError('Could not calculate ETA for the selected train', 400));
  }

  const selectedArrDate = selectedPrediction.destination ? new Date(selectedPrediction.destination.predictedArrival) : null;
  const selectedDelay = selectedPrediction.destination ? selectedPrediction.destination.expectedDelay : 0;

  // 3. Find other trains running on the same source/destination sector
  const altTrains = await Train.find({
    sourceStation: selectedTrain.sourceStation._id,
    destinationStation: selectedTrain.destinationStation._id,
    _id: { $ne: selectedTrain._id }
  }).populate('sourceStation').populate('destinationStation');

  const list = [];

  for (const alt of altTrains) {
    try {
      const rawPred = await predictionService.predictTrainETA(alt._id);
      const altPrediction = await formatPredictionResponse(alt, rawPred);

      if (altPrediction.destination) {
        const altArrDate = new Date(altPrediction.destination.predictedArrival);
        
        let timeSavedMinutes = 0;
        if (selectedArrDate) {
          timeSavedMinutes = Math.round((selectedArrDate.getTime() - altArrDate.getTime()) / (60 * 1000));
        }

        list.push({
          trainNumber: alt.trainNumber,
          trainName: alt.trainName,
          trainType: alt.trainType,
          predictedArrival: altArrDate,
          delayMinutes: altPrediction.destination.expectedDelay,
          timeSavedMinutes,
          recommendation: timeSavedMinutes > 0 ? 'Predicted to arrive earlier' : 'Arrives later than selected train'
        });
      }
    } catch (err) {
      // Ignore if some alternative train doesn't have live status/schedule
      continue;
    }
  }

  // 4. Sort alternatives by timeSavedMinutes descending (earliest first)
  list.sort((a, b) => b.timeSavedMinutes - a.timeSavedMinutes);

  res.status(200).json({
    success: true,
    data: {
      selectedTrain: {
        trainNumber: selectedTrain.trainNumber,
        trainName: selectedTrain.trainName,
        predictedArrival: selectedArrDate,
        delayMinutes: selectedDelay
      },
      alternatives: list
    }
  });
});
