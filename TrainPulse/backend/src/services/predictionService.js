const Train = require('../models/Train');
const TrainStatus = require('../models/TrainStatus');
const Route = require('../models/Route');
const Station = require('../models/Station');
const HistoricalPerformance = require('../models/HistoricalPerformance');
const Weather = require('../models/Weather');
const AppError = require('../utils/AppError');

// Helper to determine effective speed
const calculateEffectiveSpeed = (currentSpeed, averageSpeed) => {
  const defaultSpeed = 50; 
  const baseAvgSpeed = averageSpeed && averageSpeed > 0 ? averageSpeed : defaultSpeed;
  
  if (currentSpeed === undefined || currentSpeed <= 0) {
    return baseAvgSpeed;
  }
  
  // Weighted average: 70% current speed, 30% average speed
  const speed = currentSpeed * 0.7 + baseAvgSpeed * 0.3;
  return speed > 0 ? speed : baseAvgSpeed;
};

// Helper to calculate historical avg delay, speed, and halt duration for a station
const calculateHistoricalFactors = async (trainId, stationId) => {
  const history = await HistoricalPerformance.find({ trainId, stationId });
  
  if (history.length === 0) {
    return {
      historicalAverageDelay: 0,
      historicalAverageSpeed: null,
      historicalAverageHalt: 0,
      dataAvailability: false
    };
  }

  let totalDelay = 0;
  let totalSpeed = 0;
  let speedCount = 0;
  let totalHalt = 0;

  history.forEach(rec => {
    totalDelay += rec.delay;
    totalHalt += rec.haltDuration || 0;
    if (rec.averageSpeed && rec.averageSpeed > 0) {
      totalSpeed += rec.averageSpeed;
      speedCount++;
    }
  });

  return {
    historicalAverageDelay: Math.round(totalDelay / history.length),
    historicalAverageSpeed: speedCount > 0 ? Math.round(totalSpeed / speedCount) : null,
    historicalAverageHalt: Math.round(totalHalt / history.length),
    dataAvailability: true
  };
};

// Helper to parse a scheduled time string and align it to calendar Date (accounting for overnight routes)
const getScheduledArrivalDate = (scheduledArrival, sourceDepartureTime, distanceFromSource, averageSpeed) => {
  const today = new Date();
  const [depH, depM] = sourceDepartureTime.split(':').map(Number);
  const startDate = new Date(today);
  startDate.setHours(depH, depM, 0, 0);

  // Estimate travel time hours to find date offset
  const travelHours = distanceFromSource / (averageSpeed || 50);
  const arrivalDate = new Date(startDate.getTime() + travelHours * 60 * 60 * 1000);

  if (scheduledArrival && scheduledArrival !== 'Source' && scheduledArrival !== 'Destination') {
    const [arrH, arrM] = scheduledArrival.split(':').map(Number);
    arrivalDate.setHours(arrH, arrM, 0, 0);
  }

  return arrivalDate;
};

// Helper to determine confidence level string
const getConfidenceLevel = (score) => {
  if (score >= 80) return 'HIGH';
  if (score >= 60) return 'MEDIUM';
  return 'LOW';
};

const getWeatherDelay = (severity) => {
  switch (severity) {
    case 'LOW': return 1;
    case 'MODERATE': return 3;
    case 'HIGH': return 6;
    case 'SEVERE': return 12;
    default: return 0;
  }
};

// Core predictive engine
const predictTrainETA = async (trainId, scenario = null) => {
  const train = await Train.findById(trainId);
  if (!train) {
    throw new AppError('Train not found', 404);
  }

  const status = await TrainStatus.findOne({ trainId: train._id })
    .populate('currentStation')
    .populate('lastStation')
    .populate('nextStation');

  if (!status) {
    throw new AppError('Train status not found', 404);
  }

  const routes = await Route.find({ trainId: train._id })
    .populate('stationId')
    .sort({ sequenceNumber: 1 });

  if (routes.length === 0) {
    throw new AppError('Route not found', 404);
  }

  // Find index of current station in the route list
  const currentRouteIndex = routes.findIndex(
    r => r.stationId._id.toString() === status.currentStation._id.toString()
  );

  if (currentRouteIndex === -1) {
    throw new AppError('Train current station is not on its route path', 400);
  }

  const currentRoute = routes[currentRouteIndex];
  const upcomingRoutes = routes.slice(currentRouteIndex + 1);
  const isCompleted = currentRouteIndex === routes.length - 1 || (status.status === 'ARRIVED' && currentRouteIndex === routes.length - 1);

  const baselineEffectiveSpeed = calculateEffectiveSpeed(status.currentSpeed, train.averageSpeed);
  let effectiveSpeed = baselineEffectiveSpeed;
  if (scenario && scenario.speedChangePercent !== undefined) {
    effectiveSpeed = baselineEffectiveSpeed * (1 + scenario.speedChangePercent / 100);
  }
  
  const sourceDepartureTime = routes[0].scheduledDeparture;

  // Base confidence calculation (0 - 100)
  let baseConfidence = 10; // Base points for train existence
  if (status) baseConfidence += 10;
  if (routes.length > 0) baseConfidence += 10;
  
  if (status && status.currentSpeed !== undefined) {
    if (status.currentSpeed > 0 || status.status === 'AT_STATION') {
      baseConfidence += 15;
    }
  }
  if (train.averageSpeed > 0) baseConfidence += 15;

  const historicalDataCount = await HistoricalPerformance.countDocuments({ trainId: train._id });
  if (historicalDataCount > 0) {
    baseConfidence += 20;
    if (historicalDataCount >= 5) {
      baseConfidence += 15;
    } else {
      baseConfidence += 10;
    }
  }
  
  const hasHistory = historicalDataCount > 0;
  if (hasHistory) {
    baseConfidence += 15;
  } else {
    baseConfidence += 5;
  }

  // Weather availability check for confidence mapping
  let weatherStationsChecked = 0;
  let weatherStationsFound = 0;
  for (const targetRoute of upcomingRoutes) {
    weatherStationsChecked++;
    const hasWeather = await Weather.exists({ stationId: targetRoute.stationId._id });
    if (hasWeather) {
      weatherStationsFound++;
    }
  }

  let weatherConfidenceAdjustment = 0;
  if (weatherStationsChecked > 0) {
    const coverageRatio = (scenario && scenario.weatherSeverity !== undefined) ? 1.0 : (weatherStationsFound / weatherStationsChecked);
    if (coverageRatio < 0.5) {
      weatherConfidenceAdjustment = -10;
    } else if (coverageRatio < 1.0) {
      weatherConfidenceAdjustment = -5;
    }
  } else {
    weatherConfidenceAdjustment = -10;
  }
  baseConfidence += weatherConfidenceAdjustment;

  // Apply scenario uncertainty penalties
  if (scenario) {
    let penalty = 0;
    if (scenario.speedChangePercent !== undefined) penalty += 5;
    if (scenario.additionalDelayMinutes !== undefined) penalty += 5;
    if (scenario.weatherSeverity !== undefined) penalty += 10;
    baseConfidence -= penalty;
  }

  baseConfidence = Math.min(100, Math.max(0, baseConfidence));
  const baseConfidenceLevel = getConfidenceLevel(baseConfidence);

  // Handle case where train has already reached final destination
  if (isCompleted) {
    const finalRoute = routes[routes.length - 1];
    const scheduledArrivalDate = getScheduledArrivalDate(
      finalRoute.scheduledArrival,
      sourceDepartureTime,
      finalRoute.distanceFromSource,
      train.averageSpeed
    );
    const predictedArrivalDate = new Date(scheduledArrivalDate.getTime() + status.currentDelay * 60 * 1000);

    let arrivalStatus = 'ON_TIME';
    if (status.currentDelay > 2) arrivalStatus = 'DELAYED';
    else if (status.currentDelay < -2) arrivalStatus = 'EARLY';

    const completedConfidence = 100;
    const completedLevel = 'HIGH';

    return {
      nextStation: null,
      destination: {
        stationCode: finalRoute.stationId.stationCode,
        stationName: finalRoute.stationId.stationName,
        city: finalRoute.stationId.city,
        state: finalRoute.stationId.state,
        scheduledArrival: scheduledArrivalDate,
        predictedArrival: predictedArrivalDate,
        expectedDelay: status.currentDelay,
        arrivalStatus,
        confidence: completedConfidence,
        confidenceLevel: completedLevel
      },
      upcomingStations: [],
      factors: {
        currentSpeed: status.currentSpeed,
        effectiveSpeed: Math.round(effectiveSpeed),
        averageSpeed: train.averageSpeed,
        historicalAverageSpeed: null,
        currentDelay: status.currentDelay,
        historicalAverageDelay: 0,
        remainingDistance: 0,
        expectedHaltTime: 0
      },
      confidence: completedConfidence,
      confidenceLevel: completedLevel,
      delayTrend: 'STABLE',
      trendData: [],
      delayReasons: [],
      explanation: 'The train has already arrived at its final destination.',
      weatherImpact: {
        available: false,
        additionalDelayMinutes: 0
      }
    };
  }

  const upcomingPredictions = [];
  let accumulatedWeatherDelay = 0;
  let mostSevereWeather = null;
  let affectedStationName = '';

  const getSeverityValue = (sev) => {
    switch (sev) {
      case 'LOW': return 1;
      case 'MODERATE': return 2;
      case 'HIGH': return 3;
      case 'SEVERE': return 4;
      default: return 0;
    }
  };

  const mapSeverity = (dbSeverity) => {
    if (dbSeverity === 'NORMAL') return 'CLEAR';
    return dbSeverity || 'CLEAR';
  };

  for (const targetRoute of upcomingRoutes) {
    const station = targetRoute.stationId;

    // Remaining distance from current train position to target upcoming station
    const remainingDistance = Math.max(0, targetRoute.distanceFromSource - status.distanceCovered);

    // Weather impact retrieval
    const weather = await Weather.findOne({ stationId: station._id }).sort({ timestamp: -1 });

    // Weather speed reduction for this segment
    let speedFactor = 1.0;
    let weatherSeverity = weather ? weather.severity : 'NORMAL';
    
    if (scenario && scenario.weatherSeverity !== undefined) {
      weatherSeverity = scenario.weatherSeverity === 'CLEAR' ? 'NORMAL' : scenario.weatherSeverity;
    }
    
    if (weatherSeverity === 'MODERATE') speedFactor = 0.95;
    else if (weatherSeverity === 'HIGH') speedFactor = 0.85;
    else if (weatherSeverity === 'SEVERE') speedFactor = 0.70;

    // Track the most severe weather segment
    if (weatherSeverity !== 'NORMAL') {
      const currentSevVal = getSeverityValue(weatherSeverity);
      const prevSevVal = mostSevereWeather ? getSeverityValue(mostSevereWeather.severity) : 0;
      if (!mostSevereWeather || currentSevVal > prevSevVal) {
        mostSevereWeather = {
          severity: weatherSeverity,
          fog: weatherSeverity === 'HIGH' || weatherSeverity === 'SEVERE',
          rainfall: weatherSeverity === 'LOW' || weatherSeverity === 'MODERATE' ? 10 : 0
        };
        affectedStationName = station.stationCode;
      }
    }

    const adjustedSpeed = Math.max(10, effectiveSpeed * speedFactor);

    // Predicted travel time based on adjusted speed
    const predictedTravelTime = (remainingDistance / adjustedSpeed) * 60;

    // Scheduled remaining travel time
    const scheduledRemainingDistance = Math.max(0, targetRoute.distanceFromSource - currentRoute.distanceFromSource);
    const scheduledRemainingTravelTime = (scheduledRemainingDistance / (train.averageSpeed || 50)) * 60;

    // Speed deviation adjustment (slower travel adds delay, faster travel reduces delay)
    const travelTimeAdjustment = predictedTravelTime - scheduledRemainingTravelTime;

    // Expected halts for intermediate stations
    const intermediateHalts = upcomingRoutes
      .filter(r => r.sequenceNumber < targetRoute.sequenceNumber)
      .reduce((sum, r) => sum + (r.haltDuration || 0), 0);

    // Historical factor adjustment
    const hist = await calculateHistoricalFactors(train._id, station._id);
    const historicalDelayCorrection = hist.dataAvailability ? hist.historicalAverageDelay * 0.2 : 0;

    // Weather delay addition
    const localWeatherDelay = getWeatherDelay(weatherSeverity);
    accumulatedWeatherDelay += localWeatherDelay;

    // Additional delay from hypothetical scenario
    let scenarioDelay = 0;
    if (scenario && scenario.additionalDelayMinutes !== undefined) {
      scenarioDelay = scenario.additionalDelayMinutes;
    }

    const expectedDelay = Math.round(
      status.currentDelay + 
      travelTimeAdjustment + 
      historicalDelayCorrection + 
      accumulatedWeatherDelay +
      scenarioDelay
    );

    const scheduledArrivalDate = getScheduledArrivalDate(
      targetRoute.scheduledArrival,
      sourceDepartureTime,
      targetRoute.distanceFromSource,
      train.averageSpeed
    );

    const predictedArrivalDate = new Date(
      scheduledArrivalDate.getTime() + (expectedDelay + intermediateHalts) * 60 * 1000
    );

    let arrivalStatus = 'ON_TIME';
    if (expectedDelay > 2) arrivalStatus = 'DELAYED';
    else if (expectedDelay < -2) arrivalStatus = 'EARLY';

    // Station-wise confidence score decay
    const seqDiff = targetRoute.sequenceNumber - currentRoute.sequenceNumber;
    const stationConfidence = Math.max(30, Math.round(baseConfidence - seqDiff * 2));
    const stationConfidenceLevel = getConfidenceLevel(stationConfidence);

    upcomingPredictions.push({
      stationCode: station.stationCode,
      stationName: station.stationName,
      city: station.city,
      state: station.state,
      sequenceNumber: targetRoute.sequenceNumber,
      scheduledArrival: scheduledArrivalDate,
      predictedArrival: predictedArrivalDate,
      expectedDelay,
      arrivalStatus,
      confidence: stationConfidence,
      confidenceLevel: stationConfidenceLevel
    });
  }

  const nextStationPrediction = upcomingPredictions[0] || null;
  const destinationPrediction = upcomingPredictions[upcomingPredictions.length - 1] || null;

  const destRoute = upcomingRoutes[upcomingRoutes.length - 1];
  const destHist = await calculateHistoricalFactors(train._id, destRoute.stationId._id);
  const totalUpcomingHaltTime = upcomingRoutes
    .slice(0, -1)
    .reduce((sum, r) => sum + (r.haltDuration || 0), 0);

  // Delay Trend Logic
  let delayTrend = 'STABLE';
  if (destinationPrediction) {
    const diff = destinationPrediction.expectedDelay - status.currentDelay;
    if (diff > 2) {
      delayTrend = 'INCREASING';
    } else if (diff < -2) {
      delayTrend = 'DECREASING';
    }
  }

  const trendData = upcomingPredictions.map(s => ({
    stationCode: s.stationCode,
    stationName: s.stationName,
    expectedDelay: s.expectedDelay
  }));

  // Delay Reason Analysis
  const reasons = [];
  
  if (status.currentDelay > 5) {
    reasons.push("Previous station delay is contributing to the predicted arrival delay.");
  }
  
  const targetSpeed = destHist.historicalAverageSpeed || train.averageSpeed || 50;
  if (status.status !== 'AT_STATION' && status.currentSpeed > 0 && status.currentSpeed < targetSpeed - 10) {
    reasons.push("Current speed is below the historical average.");
  }
  
  let hasLongHalt = false;
  for (const r of upcomingRoutes) {
    if (r.haltDuration > 5) {
      hasLongHalt = true;
      break;
    }
  }
  if (hasLongHalt || totalUpcomingHaltTime > 15) {
    reasons.push("Longer-than-usual station halt may increase the expected delay.");
  }
  
  if (destHist.historicalAverageDelay > 10) {
    reasons.push("Historical data indicates potential route congestion.");
  }
  
  if (status.currentDelay > 20) {
    reasons.push("Operational delay is affecting the current run.");
  }

  if (status.currentDelay > 5 && delayTrend === 'DECREASING') {
    reasons.push("The train is showing signs of recovery from previous delay.");
  }

  if (accumulatedWeatherDelay > 0) {
    reasons.push("Reduced visibility and adverse weather conditions may increase travel time.");
  }

  // Explainable AI Explanation Generator
  let explanation = '';
  const finalExpectedDelay = destinationPrediction ? destinationPrediction.expectedDelay : 0;
  const isDelayed = finalExpectedDelay > 2;
  const isEarly = finalExpectedDelay < -2;

  // Weather clause format helper
  let weatherClause = '';
  if (mostSevereWeather && accumulatedWeatherDelay > 0) {
    const sevLabel = mostSevereWeather.severity.toLowerCase();
    let condLabel = 'adverse weather';
    if (mostSevereWeather.fog) condLabel = 'foggy conditions';
    else if (mostSevereWeather.rainfall > 0) condLabel = 'rainfall';
    weatherClause = `${sevLabel} ${condLabel} may increase travel time`;
  }

  if (isEarly || (status.currentDelay < -2 && !isDelayed)) {
    explanation = "The train is currently running ahead of schedule, although future travel conditions may reduce part of the time advantage.";
    if (!mostSevereWeather || accumulatedWeatherDelay === 0) {
      explanation += " Weather conditions are clear, so no additional weather-related delay has been applied.";
    }
  } else if (isDelayed) {
    const trendText = delayTrend === 'INCREASING' ? 'Expected delay is increasing' : (delayTrend === 'DECREASING' ? 'Expected delay is decreasing' : 'Expected delay is stable');
    const clauses = [];
    if (reasons.includes("Current speed is below the historical average.")) {
      clauses.push("current speed is below the historical average");
    }
    if (reasons.includes("Previous station delay is contributing to the predicted arrival delay.")) {
      clauses.push("the train is carrying a delay from the previous station");
    }
    if (reasons.includes("Longer-than-usual station halt may increase the expected delay.")) {
      clauses.push("longer station halts are expected");
    }
    if (reasons.includes("Historical data indicates potential route congestion.")) {
      clauses.push("historical performance shows potential route congestion");
    }
    if (weatherClause) {
      clauses.push(weatherClause);
    }

    if (clauses.length > 0) {
      explanation = `${trendText} because ${clauses.join(' and ')}.`;
    } else {
      explanation = `${trendText} due to ongoing operational conditions.`;
    }

    if (!mostSevereWeather || accumulatedWeatherDelay === 0) {
      explanation += " Weather conditions are clear, so no additional weather-related delay has been applied.";
    }
  } else {
    explanation = "The predicted arrival remains close to schedule because current speed and historical performance are consistent with normal operation.";
    if (!mostSevereWeather || accumulatedWeatherDelay === 0) {
      explanation += " Weather conditions are clear, so no additional weather-related delay has been applied.";
    }
  }

  // Construct weather impact structure
  let weatherImpact = { available: false, additionalDelayMinutes: 0 };
  if (mostSevereWeather) {
    let condition = 'Clear';
    if (mostSevereWeather.fog) condition = 'Foggy';
    else if (mostSevereWeather.rainfall > 15) condition = 'Heavy Rain';
    else if (mostSevereWeather.rainfall > 0) condition = 'Light Rain';

    weatherImpact = {
      condition,
      severity: mapSeverity(mostSevereWeather.severity),
      additionalDelayMinutes: accumulatedWeatherDelay,
      affectedStation: affectedStationName
    };
  }

  return {
    nextStation: nextStationPrediction ? {
      stationCode: nextStationPrediction.stationCode,
      stationName: nextStationPrediction.stationName,
      city: nextStationPrediction.city,
      state: nextStationPrediction.state,
      scheduledArrival: nextStationPrediction.scheduledArrival,
      predictedArrival: nextStationPrediction.predictedArrival,
      expectedDelay: nextStationPrediction.expectedDelay,
      arrivalStatus: nextStationPrediction.arrivalStatus,
      confidence: nextStationPrediction.confidence,
      confidenceLevel: nextStationPrediction.confidenceLevel
    } : null,
    destination: destinationPrediction ? {
      stationCode: destinationPrediction.stationCode,
      stationName: destinationPrediction.stationName,
      city: destinationPrediction.city,
      state: destinationPrediction.state,
      scheduledArrival: destinationPrediction.scheduledArrival,
      predictedArrival: destinationPrediction.predictedArrival,
      expectedDelay: destinationPrediction.expectedDelay,
      arrivalStatus: destinationPrediction.arrivalStatus,
      confidence: destinationPrediction.confidence,
      confidenceLevel: destinationPrediction.confidenceLevel
    } : null,
    upcomingStations: upcomingPredictions,
    factors: {
      currentSpeed: status.currentSpeed,
      effectiveSpeed: Math.round(effectiveSpeed),
      averageSpeed: train.averageSpeed,
      historicalAverageSpeed: destHist.historicalAverageSpeed,
      currentDelay: status.currentDelay,
      historicalAverageDelay: destHist.historicalAverageDelay,
      remainingDistance: Math.max(0, train.totalDistance - status.distanceCovered),
      expectedHaltTime: totalUpcomingHaltTime
    },
    confidence: baseConfidence,
    confidenceLevel: baseConfidenceLevel,
    delayTrend,
    trendData,
    delayReasons: reasons,
    explanation,
    weatherImpact
  };
};

module.exports = {
  calculateEffectiveSpeed,
  calculateHistoricalFactors,
  predictTrainETA
};
