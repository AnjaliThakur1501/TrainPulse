import { useState, useEffect } from 'react';
import { runWhatIfSimulation } from '../services/simulationService';

export default function useSimulation() {
  const [trainId, setTrainId] = useState('');
  const [initialDelay, setInitialDelay] = useState(15);
  const [weather, setWeather] = useState('Clear');
  const [passengerLoad, setPassengerLoad] = useState('Medium');
  const [trackCondition, setTrackCondition] = useState('Normal');
  
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  // Load history from localStorage if available
  useEffect(() => {
    const saved = localStorage.getItem('simulation_history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const runSimulation = async () => {
    if (!trainId) {
      alert('Please select a train first');
      return;
    }
    setLoading(true);
    try {
      const simResult = await runWhatIfSimulation(trainId, initialDelay, weather, passengerLoad, trackCondition);
      if (simResult) {
        setResult(simResult);
        const newHistoryItem = {
          id: Date.now(),
          timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
          trainNumber: simResult.trainNumber,
          trainName: simResult.trainName,
          weather,
          passengerLoad,
          trackCondition,
          predictedDelay: simResult.metrics.predictedTotalDelay,
        };
        const updatedHistory = [newHistoryItem, ...history.slice(0, 4)];
        setHistory(updatedHistory);
        localStorage.setItem('simulation_history', JSON.stringify(updatedHistory));
      }
    } catch (err) {
      console.error('Failed to run simulation:', err);
    } finally {
      setLoading(false);
    }
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem('simulation_history');
  };

  const loadScenario = (scen) => {
    setTrainId(scen.trainId || '');
    setInitialDelay(scen.initialDelay || 0);
    setWeather(scen.weather || 'Clear');
    setPassengerLoad(scen.passengerLoad || 'Medium');
    setTrackCondition(scen.trackCondition || 'Normal');
  };

  return {
    trainId,
    setTrainId,
    initialDelay,
    setInitialDelay,
    weather,
    setWeather,
    passengerLoad,
    setPassengerLoad,
    trackCondition,
    setTrackCondition,
    result,
    history,
    loading,
    runSimulation,
    clearHistory,
    loadScenario,
  };
}
