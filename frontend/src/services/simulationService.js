const API_URL = 'http://localhost:5000/api';

export async function runWhatIfSimulation(trainId, initialDelay, weather, passengerLoad, trackCondition) {
  // Map frontend parameters to backend what-if expected fields:
  // trainId, speedChangePercent, additionalDelayMinutes, weatherSeverity
  let speedChangePercent = 0;
  if (trackCondition === 'Maintenance') speedChangePercent = -20;
  else if (trackCondition === 'Construction') speedChangePercent = -40;

  let weatherSeverity = 'CLEAR';
  if (weather === 'Rain') weatherSeverity = 'MODERATE';
  else if (weather === 'Fog') weatherSeverity = 'HIGH';
  else if (weather === 'Storm') weatherSeverity = 'SEVERE';

  const body = {
    trainId,
    additionalDelayMinutes: Number(initialDelay) || 0,
    speedChangePercent,
    weatherSeverity
  };

  try {
    const res = await fetch(`${API_URL}/what-if`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    });
    const resData = await res.json();
    if (!resData.success) return null;

    const sim = resData.data;

    return {
      trainId: trainId,
      trainNumber: sim.train ? sim.train.trainNumber : '',
      trainName: sim.train ? sim.train.trainName : '',
      inputs: {
        initialDelay,
        weather,
        passengerLoad,
        trackCondition
      },
      metrics: {
        originalDuration: 'N/A',
        combinedMultiplier: 1.0,
        predictedTotalDelay: sim.destination ? sim.destination.simulatedExpectedDelay : 0,
        netAddedDelay: sim.differenceMinutes || 0
      },
      route: (sim.upcomingStations || []).map(stop => ({
        station: stop.stationName,
        code: stop.stationCode,
        originalTime: stop.baselinePredictedArrival || '--:--',
        simulatedTime: stop.simulatedPredictedArrival || '--:--',
        addedDelay: stop.simulatedExpectedDelay || 0
      }))
    };
  } catch (err) {
    console.error('Failed to run what-if simulation:', err);
    return null;
  }
}
