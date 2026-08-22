import React from 'react';
import useSimulation from '../hooks/useSimulation';
import SimulationForm from '../components/simulation/SimulationForm';
import SimulationControls from '../components/simulation/SimulationControls';
import SimulationResult from '../components/simulation/SimulationResult';
import ScenarioCard from '../components/simulation/ScenarioCard';
import ComparisonCard from '../components/simulation/ComparisonCard';
import { getAllTrains } from '../services/trainService';

export default function Simulation() {
  const {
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
  } = useSimulation();

  // Get all trains to populate select options
  const trains = getAllTrains();

  // De-duplicate trains by id
  const uniqueTrains = Array.from(new Map(trains.map(t => [t.id, t])).values());

  const handleReset = () => {
    setTrainId(uniqueTrains.length > 0 ? uniqueTrains[0].id : '');
    setInitialDelay(0);
    setWeather('Clear');
    setPassengerLoad('Medium');
    setTrackCondition('Normal');
  };

  return (
    <>
      <div className="page-header">
        <div className="container">
          <h2>🔮 AI What-If Simulation Panel</h2>
          <p>Model cumulative delays, weather conditions, track speed restrictions, and passenger loads</p>
        </div>
      </div>

      <div className="container" style={{ paddingTop: 'var(--space-xl)', paddingBottom: 'var(--space-3xl)' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 2fr',
          gap: 'var(--space-xl)'
        }} className="responsive-dashboard-row">
          
          {/* Left Column: Form Inputs & Presets */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
            <div style={{ background: 'var(--white)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--gray-200)', padding: 'var(--space-xl)', boxShadow: 'var(--shadow-sm)' }}>
              <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: '700', marginBottom: 'var(--space-lg)', color: 'var(--text-primary)' }}>
                🎛️ Simulation Parameters
              </h3>
              
              <SimulationForm
                trainId={trainId}
                setTrainId={setTrainId}
                initialDelay={initialDelay}
                setInitialDelay={setInitialDelay}
                weather={weather}
                setWeather={setWeather}
                passengerLoad={passengerLoad}
                setPassengerLoad={setPassengerLoad}
                trackCondition={trackCondition}
                setTrackCondition={setTrackCondition}
                trains={uniqueTrains}
              />

              <SimulationControls
                onRun={runSimulation}
                onReset={handleReset}
                loading={loading}
              />
            </div>

            {/* Scenario Card Presets */}
            <ScenarioCard onSelect={loadScenario} />

            {/* Simulation History */}
            {history.length > 0 && (
              <div style={{ background: 'var(--white)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--gray-200)', padding: 'var(--space-xl)', boxShadow: 'var(--shadow-sm)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-md)' }}>
                  <h3 style={{ fontSize: 'var(--font-size-sm)', fontWeight: '700' }}>⌛ Run History</h3>
                  <button onClick={clearHistory} style={{ background: 'none', border: 'none', color: 'var(--danger)', fontSize: '0.75rem', fontWeight: '600', cursor: 'pointer' }}>
                    Clear
                  </button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {history.map((h) => (
                    <div key={h.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', borderBottom: '1px solid var(--gray-100)', paddingBottom: '4px' }}>
                      <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>
                        #{h.trainNumber} ({h.weather}/{h.trackCondition})
                      </span>
                      <span style={{ color: 'var(--danger)', fontWeight: '700' }}>
                        +{h.predictedDelay}m
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Simulated Output & Timeline Comparison */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
            
            {/* If no result is loaded */}
            {!result && (
              <div style={{
                background: 'var(--white)',
                borderRadius: 'var(--radius-lg)',
                border: '1px dashed var(--gray-400)',
                padding: 'var(--space-3xl)',
                textAlignment: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: '300px'
              }}>
                <div style={{ fontSize: '3rem', marginBottom: 'var(--space-md)' }}>🔮</div>
                <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: '600', color: 'var(--text-primary)' }}>Ready for Simulation</h3>
                <p style={{ color: 'var(--text-secondary)', maxWidth: '320px', fontSize: 'var(--font-size-sm)', marginTop: '4px' }}>
                  Adjust parameters on the left and click "Run Simulation" to calculate live route updates.
                </p>
              </div>
            )}

            {/* Results cards */}
            {result && (
              <>
                <SimulationResult result={result} />
                <ComparisonCard route={result.route} />
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
