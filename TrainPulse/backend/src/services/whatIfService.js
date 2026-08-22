const Train = require('../models/Train');
const predictionService = require('./predictionService');
const { formatPredictionResponse } = require('../utils/predictionFormatter');

const generateScenarioSummary = (scenario, differenceMinutes) => {
  const parts = [];
  if (scenario.speedChangePercent !== undefined) {
    const type = scenario.speedChangePercent < 0 ? 'reduction' : 'increase';
    parts.push(`a ${Math.abs(scenario.speedChangePercent)}% speed ${type}`);
  }
  if (scenario.additionalDelayMinutes !== undefined) {
    parts.push(`${scenario.additionalDelayMinutes} additional minutes of delay`);
  }
  if (scenario.weatherSeverity !== undefined) {
    parts.push(`${scenario.weatherSeverity} weather severity`);
  }

  const changeWord = differenceMinutes >= 0 ? 'increases' : 'decreases';
  const diffAbs = Math.abs(differenceMinutes);

  let partsStr = '';
  if (parts.length === 1) {
    partsStr = parts[0];
  } else if (parts.length === 2) {
    partsStr = `${parts[0]} and ${parts[1]}`;
  } else if (parts.length === 3) {
    partsStr = `${parts[0]}, ${parts[1]}, and ${parts[2]}`;
  }

  return `With ${partsStr}, the predicted destination delay ${changeWord} by ${diffAbs} minutes.`;
};

const generateScenarioExplanation = (scenario, differenceMinutes) => {
  const clauses = [];
  if (scenario.speedChangePercent !== undefined) {
    if (scenario.speedChangePercent < 0) {
      clauses.push("reduced speed increases travel time");
    } else {
      clauses.push("increased speed reduces travel time");
    }
  }
  if (scenario.additionalDelayMinutes !== undefined) {
    clauses.push("the additional delay is carried forward");
  }
  if (scenario.weatherSeverity !== undefined && scenario.weatherSeverity !== 'CLEAR') {
    clauses.push(`${scenario.weatherSeverity} weather conditions add further travel impact`);
  }

  const timeWord = differenceMinutes >= 0 ? 'later' : 'earlier';

  let clausesStr = '';
  if (clauses.length === 1) {
    clausesStr = clauses[0];
  } else if (clauses.length === 2) {
    clausesStr = `${clauses[0]} and ${clauses[1]}`;
  } else if (clauses.length === 3) {
    clausesStr = `${clauses[0]}, ${clauses[1]}, and ${clauses[2]}`;
  } else {
    clausesStr = "no significant changes were simulated";
  }

  return `The simulated arrival is ${timeWord} because ${clausesStr}.`;
};

const runWhatIfSimulation = async (trainId, scenario) => {
  const train = await Train.findById(trainId)
    .populate('sourceStation')
    .populate('destinationStation');
  if (!train) {
    return null;
  }

  // 1. Run baseline prediction
  const baselineRaw = await predictionService.predictTrainETA(trainId);
  const baselineFormatted = await formatPredictionResponse(train, baselineRaw);

  // 2. Run simulation prediction
  const simulationRaw = await predictionService.predictTrainETA(trainId, scenario);
  const simulationFormatted = await formatPredictionResponse(train, simulationRaw);

  // 3. Difference and summary
  const baselineDelay = baselineFormatted.destination ? baselineFormatted.destination.expectedDelay : 0;
  const simulatedDelay = simulationFormatted.destination ? simulationFormatted.destination.expectedDelay : 0;
  const differenceMinutes = simulatedDelay - baselineDelay;

  const summary = generateScenarioSummary(scenario, differenceMinutes);
  const explanation = generateScenarioExplanation(scenario, differenceMinutes);

  // 4. Merge stations for frontend convenience
  const mergedUpcomingStations = (baselineFormatted.upcomingStations || []).map(bStation => {
    const sStation = (simulationFormatted.upcomingStations || []).find(s => s.stationCode === bStation.stationCode);
    return {
      stationCode: bStation.stationCode,
      stationName: bStation.stationName,
      sequenceNumber: bStation.sequenceNumber,
      baselineExpectedDelay: bStation.expectedDelay,
      simulatedExpectedDelay: sStation ? sStation.expectedDelay : bStation.expectedDelay,
      baselinePredictedArrival: bStation.predictedArrival,
      simulatedPredictedArrival: sStation ? sStation.predictedArrival : bStation.predictedArrival
    };
  });

  const mergedDestination = {
    stationCode: baselineFormatted.destination ? baselineFormatted.destination.stationCode : null,
    stationName: baselineFormatted.destination ? baselineFormatted.destination.stationName : null,
    baselinePredictedArrival: baselineFormatted.destination ? baselineFormatted.destination.predictedArrival : null,
    simulatedPredictedArrival: simulationFormatted.destination ? simulationFormatted.destination.predictedArrival : null,
    baselineExpectedDelay: baselineDelay,
    simulatedExpectedDelay: simulatedDelay,
    differenceMinutes,
    arrivalStatus: simulationFormatted.destination ? simulationFormatted.destination.arrivalStatus : 'ON_TIME'
  };

  const actualWeather = baselineRaw.weatherImpact?.severity || 'CLEAR';
  const simulatedWeather = scenario.weatherSeverity || actualWeather;

  return {
    train: {
      trainNumber: train.trainNumber,
      trainName: train.trainName,
      source: train.sourceStation ? train.sourceStation.stationName : '',
      destination: train.destinationStation ? train.destinationStation.stationName : ''
    },
    scenario,
    weatherScenario: {
      actualWeather,
      simulatedWeather
    },
    baseline: {
      nextStation: baselineFormatted.nextStation,
      upcomingStations: baselineFormatted.upcomingStations,
      destination: baselineFormatted.destination,
      confidence: baselineFormatted.confidence,
      confidenceLevel: baselineFormatted.confidenceLevel,
      delayTrend: baselineFormatted.delayTrend
    },
    simulation: {
      nextStation: simulationFormatted.nextStation,
      upcomingStations: simulationFormatted.upcomingStations,
      destination: simulationFormatted.destination,
      confidence: simulationFormatted.confidence,
      confidenceLevel: simulationFormatted.confidenceLevel,
      delayTrend: simulationFormatted.delayTrend
    },
    upcomingStations: mergedUpcomingStations,
    destination: mergedDestination,
    differenceMinutes,
    summary,
    explanation
  };
};

module.exports = {
  generateScenarioSummary,
  generateScenarioExplanation,
  runWhatIfSimulation
};
