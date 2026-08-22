import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getTrainById, getTrainStatus } from '../services/trainService';
import TrainDetailsComponent from '../components/train/TrainDetails';

export default function TrainDetailsPage() {
  const { id } = useParams();
  const [train, setTrain] = useState(null);
  const [status, setStatus] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [alternatives, setAlternatives] = useState([]);
  const [speedAnalysis, setSpeedAnalysis] = useState(null);
  const [historical, setHistorical] = useState(null);
  const [loading, setLoading] = useState(true);

  // Favorites & Active Journeys State
  const [isFavorite, setIsFavorite] = useState(false);
  const [isActiveJourney, setIsActiveJourney] = useState(false);
  const [favMessage, setFavMessage] = useState('');
  const [journeyMessage, setJourneyMessage] = useState('');

  const API_URL = 'http://localhost:5000/api';

  function getHeaders() {
    const token = localStorage.getItem('railpulse_token');
    const headers = { 'Content-Type': 'application/json' };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  }

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const trainData = await getTrainById(id);
        if (!trainData) {
          setTrain(null);
          setLoading(false);
          return;
        }
        setTrain(trainData);

        // Fetch Live telemetry status
        const statusData = await getTrainStatus(id);
        setStatus(statusData);

        // Fetch dynamic ETA predictions
        const etaRes = await fetch(`${API_URL}/trains/${id}/eta`);
        const etaData = await etaRes.json();
        if (etaData.success) {
          setPrediction(etaData.data);
        }

        // Fetch overlapping alternative routes
        const altRes = await fetch(`${API_URL}/trains/${id}/alternatives`);
        const altData = await altRes.json();
        if (altData.success) {
          setAlternatives(altData.data || []);
        }

        // Fetch speed trends
        const speedRes = await fetch(`${API_URL}/trains/${id}/speed-analysis`);
        const speedData = await speedRes.json();
        if (speedData.success) {
          setSpeedAnalysis(speedData.data);
        }

        // Fetch historical statistics
        const histRes = await fetch(`${API_URL}/trains/${id}/historical-performance`);
        const histData = await histRes.json();
        if (histData.success) {
          setHistorical(histData.data);
        }

        // Check user favorites / journeys if logged in
        const token = localStorage.getItem('railpulse_token');
        if (token) {
          const favsRes = await fetch(`${API_URL}/users/favorites`, { headers: getHeaders() });
          const favsData = await favsRes.json();
          if (favsData.success) {
            const list = favsData.data || [];
            setIsFavorite(list.some(f => f._id === id || f.id === id));
          }

          const jRes = await fetch(`${API_URL}/users/active-journeys`, { headers: getHeaders() });
          const jData = await jRes.json();
          if (jData.success) {
            const list = jData.data || [];
            setIsActiveJourney(list.some(j => j._id === id || j.id === id));
          }
        }

      } catch (err) {
        console.error('Error fetching train detail APIs:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [id]);

  const toggleFavorite = async () => {
    const token = localStorage.getItem('railpulse_token');
    if (!token) {
      setFavMessage('Please login first to save favorites.');
      return;
    }
    try {
      if (isFavorite) {
        const res = await fetch(`${API_URL}/users/favorites/${id}`, {
          method: 'DELETE',
          headers: getHeaders()
        });
        if (res.ok) {
          setIsFavorite(false);
          setFavMessage('Removed from favorites.');
        }
      } else {
        const res = await fetch(`${API_URL}/users/favorites`, {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify({ trainId: id })
        });
        if (res.ok) {
          setIsFavorite(true);
          setFavMessage('Added to favorites!');
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const toggleActiveJourney = async () => {
    const token = localStorage.getItem('railpulse_token');
    if (!token) {
      setJourneyMessage('Please login first to track active journeys.');
      return;
    }
    try {
      const res = await fetch(`${API_URL}/users/active-journeys`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ trainId: id })
      });
      const data = await res.json();
      if (res.ok) {
        setIsActiveJourney(true);
        setJourneyMessage('Journey is active and notifications will trigger.');
      } else {
        setJourneyMessage(data.message || 'Error tracking journey.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '100px 0', textAlign: 'center' }}>
        <div style={{ fontSize: '2rem' }}>🔄 Loading train intelligence dashboard...</div>
      </div>
    );
  }

  if (!train) {
    return (
      <div className="container" style={{ paddingTop: 'var(--space-xl)', paddingBottom: 'var(--space-3xl)' }}>
        <div className="empty-state">
          <div className="empty-state-icon">🚫</div>
          <h3>Train Not Found</h3>
          <p>The train you're looking for doesn't exist or may have been removed.</p>
          <Link to="/search" className="btn btn-primary" style={{ marginTop: 'var(--space-lg)', display: 'inline-flex' }}>
            ← Search Again
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="page-header">
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2>Train #{train.number} — {train.name}</h2>
            <p>{train.from.name} to {train.to.name}</p>
          </div>
          <div className="breadcrumbs">
            <Link to="/">Home</Link>
            <span>/</span>
            <Link to="/search">Search</Link>
            <span>/</span>
            <span>Details</span>
          </div>
        </div>
      </div>

      <div className="container details-page" style={{ paddingBottom: '100px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-md)' }}>
          <Link to={-1} className="back-link" onClick={(e) => { e.preventDefault(); window.history.back(); }}>
            ← Back to Results
          </Link>

          <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
            <button onClick={toggleFavorite} className={`btn btn-sm ${isFavorite ? 'btn-accent' : 'btn-outline'}`}>
              {isFavorite ? '⭐ Favorited' : '☆ Add Favorite'}
            </button>
            <button onClick={toggleActiveJourney} className={`btn btn-sm ${isActiveJourney ? 'btn-primary' : 'btn-outline'}`}>
              {isActiveJourney ? '🚀 Active Journey' : 'Track Active Journey'}
            </button>
          </div>
        </div>

        {favMessage && <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--accent-dark)', textAlign: 'right', marginBottom: '4px' }}>{favMessage}</div>}
        {journeyMessage && <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--primary-dark)', textAlign: 'right', marginBottom: '8px' }}>{journeyMessage}</div>}

        {/* Train Info Header */}
        <TrainDetailsComponent train={train} />

        {/* Live Running Telemetry Status */}
        {status && (
          <div className="status-card" style={{ marginBottom: 'var(--space-xl)' }}>
            <h3>📡 Live Running Telemetry (Simulated)</h3>
            <div className="status-grid">
              <div className="status-item">
                <div className="status-item-label">Operational Status</div>
                <div className="status-item-value">
                  <span className={`status-badge ${status.status === 'ON_TIME' || status.status === 'On Time' ? 'status-on-time' : 'status-delayed'}`}>
                    <span className="status-dot"></span>
                    {status.status}
                  </span>
                </div>
              </div>
              <div className="status-item">
                <div className="status-item-label">Current Position</div>
                <div className="status-item-value">{status.currentStation}</div>
              </div>
              <div className="status-item">
                <div className="status-item-label">Next Stop</div>
                <div className="status-item-value">{status.nextStation}</div>
              </div>
              <div className="status-item">
                <div className="status-item-label">Current Delay</div>
                <div className="status-item-value" style={{ color: status.delay !== '0 min' ? 'var(--danger)' : 'var(--success)' }}>
                  {status.delay === '0 min' ? 'No Delay' : status.delay}
                </div>
              </div>
              <div className="status-item">
                <div className="status-item-label">Telemetry Speed</div>
                <div className="status-item-value">{status.currentSpeed} km/h</div>
              </div>
              <div className="status-item">
                <div className="status-item-label">Last Updated</div>
                <div className="status-item-value">{status.lastUpdated}</div>
              </div>
            </div>
          </div>
        )}

        {/* Dynamic ETA Forecasting & Explainable AI Predictions */}
        {prediction && (
          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 'var(--space-lg)', marginBottom: 'var(--space-xl)' }} className="responsive-dashboard-row">
            <div style={{ background: 'var(--white)', border: '1px solid var(--gray-200)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-xl)', boxShadow: 'var(--shadow-sm)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-md)' }}>
                <h3 style={{ color: 'var(--primary)' }}>🧠 Dynamic ETA Forecasting (AI/ML Hybrid Model)</h3>
                <span className={`status-badge ${prediction.confidenceLevel === 'High' ? 'status-on-time' : 'status-delayed'}`} style={{ fontSize: '11px' }}>
                  Confidence: {prediction.confidence}% ({prediction.confidenceLevel})
                </span>
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ padding: '12px', background: 'var(--gray-50)', borderRadius: 'var(--radius-md)', borderLeft: '4px solid var(--primary)' }}>
                  <div style={{ fontWeight: '700', fontSize: 'var(--font-size-sm)', color: 'var(--primary-dark)', marginBottom: '4px' }}>
                    Explainable AI Prediction Advisory:
                  </div>
                  <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                    "{prediction.explanation}"
                  </p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-sm)' }}>
                  <div style={{ background: 'var(--gray-50)', padding: '10px', borderRadius: 'var(--radius-sm)', textAlign: 'center' }}>
                    <div style={{ fontSize: '9px', fontWeight: '700', color: 'var(--text-muted)' }}>DESTINATION ETA</div>
                    <div style={{ fontSize: 'var(--font-size-md)', fontWeight: '800', color: 'var(--primary-light)' }}>
                      {prediction.destination ? prediction.destination.predictedArrival : '--:--'}
                    </div>
                  </div>
                  <div style={{ background: 'var(--gray-50)', padding: '10px', borderRadius: 'var(--radius-sm)', textAlign: 'center' }}>
                    <div style={{ fontSize: '9px', fontWeight: '700', color: 'var(--text-muted)' }}>PREDICTED DELAY</div>
                    <div style={{ fontSize: 'var(--font-size-md)', fontWeight: '800', color: 'var(--danger)' }}>
                      +{prediction.destination ? prediction.destination.expectedDelay : 0} mins
                    </div>
                  </div>
                  <div style={{ background: 'var(--gray-50)', padding: '10px', borderRadius: 'var(--radius-sm)', textAlign: 'center' }}>
                    <div style={{ fontSize: '9px', fontWeight: '700', color: 'var(--text-muted)' }}>DELAY TREND</div>
                    <div style={{ fontSize: 'var(--font-size-md)', fontWeight: '800', color: 'var(--accent-dark)' }}>
                      {prediction.delayTrend}
                    </div>
                  </div>
                </div>

                {prediction.delayReasons && prediction.delayReasons.length > 0 && (
                  <div>
                    <span style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)' }}>CONTRIBUTING DELAY FACTORS:</span>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '4px' }}>
                      {prediction.delayReasons.map((reason, idx) => (
                        <span key={idx} style={{ background: '#f5f5f5', border: '1px solid var(--gray-300)', padding: '4px 8px', borderRadius: '20px', fontSize: '10px', fontWeight: '600', color: 'var(--text-secondary)' }}>
                          ⚠️ {reason}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Weather Impact */}
            {prediction.weatherImpact && (
              <div style={{ background: 'var(--white)', border: '1px solid var(--gray-200)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-xl)', boxShadow: 'var(--shadow-sm)' }}>
                <h3 style={{ marginBottom: 'var(--space-md)', color: 'var(--primary)' }}>☁️ Weather Impact Analysis</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <div style={{ background: 'var(--gray-50)', padding: '10px', borderRadius: 'var(--radius-sm)' }}>
                      <span style={{ fontSize: '9px', color: 'var(--text-muted)', fontWeight: '700' }}>TEMPERATURE</span>
                      <div style={{ fontSize: 'var(--font-size-lg)', fontWeight: '800' }}>{prediction.weatherImpact.temperature}°C</div>
                    </div>
                    <div style={{ background: 'var(--gray-50)', padding: '10px', borderRadius: 'var(--radius-sm)' }}>
                      <span style={{ fontSize: '9px', color: 'var(--text-muted)', fontWeight: '700' }}>SEVERITY</span>
                      <div style={{ fontSize: 'var(--font-size-lg)', fontWeight: '800', color: 'var(--danger)' }}>
                        {prediction.weatherImpact.severity}
                      </div>
                    </div>
                  </div>

                  <div style={{ background: 'var(--gray-50)', padding: '10px', borderRadius: 'var(--radius-md)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--font-size-xs)', marginBottom: '4px' }}>
                      <span style={{ fontWeight: '600' }}>Rain Intensity:</span>
                      <span>{prediction.weatherImpact.rainPercent || 0}%</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--font-size-xs)', marginBottom: '4px' }}>
                      <span style={{ fontWeight: '600' }}>Fog Density:</span>
                      <span>{prediction.weatherImpact.fogPercent || 0}%</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--font-size-xs)' }}>
                      <span style={{ fontWeight: '600' }}>Visibility Index:</span>
                      <span>{prediction.weatherImpact.visibilityDistance || 0} km</span>
                    </div>
                  </div>

                  {prediction.weatherImpact.warningText && (
                    <div style={{ background: '#fffde7', color: 'var(--accent-dark)', border: '1px solid #fff59d', padding: '10px', borderRadius: 'var(--radius-sm)', fontSize: '0.75rem', fontWeight: '600' }}>
                      ⚡ Warning: {prediction.weatherImpact.warningText}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Station-Wise Predicted ETA Timetable */}
        {prediction && prediction.upcomingStations && (
          <div style={{ background: 'var(--white)', border: '1px solid var(--gray-200)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-xl)', boxShadow: 'var(--shadow-sm)', marginBottom: 'var(--space-xl)' }}>
            <h3 style={{ marginBottom: 'var(--space-md)', color: 'var(--primary)' }}>🚉 Upcoming Station Predicted ETA Timetable</h3>
            <div className="table-responsive">
              <table className="table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid var(--gray-300)', paddingBottom: '8px' }}>
                    <th style={{ padding: '10px 8px' }}>Station</th>
                    <th>Scheduled Arrival</th>
                    <th>Predicted Arrival</th>
                    <th>Expected Delay</th>
                    <th>Confidence</th>
                  </tr>
                </thead>
                <tbody>
                  {prediction.upcomingStations.map((stop, idx) => (
                    <tr key={idx} style={{ borderBottom: '1px solid var(--gray-200)' }}>
                      <td style={{ padding: '12px 8px', fontWeight: '700' }}>
                        {stop.stationName} ({stop.stationCode})
                      </td>
                      <td>{stop.scheduledArrival}</td>
                      <td style={{ color: stop.expectedDelay > 0 ? 'var(--danger)' : 'var(--success)' }}>
                        {stop.predictedArrival}
                      </td>
                      <td>{stop.expectedDelay > 0 ? `+${stop.expectedDelay} min` : 'On Time'}</td>
                      <td>
                        <span className={`status-badge ${stop.confidenceLevel === 'High' ? 'status-on-time' : 'status-delayed'}`} style={{ fontSize: '10px', padding: '2px 8px' }}>
                          {stop.confidence}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Route Alternatives */}
        {alternatives && alternatives.length > 0 && (
          <div style={{ background: 'var(--white)', border: '1px solid var(--gray-200)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-xl)', boxShadow: 'var(--shadow-sm)', marginBottom: 'var(--space-xl)' }}>
            <h3 style={{ marginBottom: 'var(--space-md)', color: 'var(--primary)' }}>⚡ Recommended Alternative Sector Routes</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {alternatives.map((alt, idx) => (
                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--gray-50)', padding: 'var(--space-md)', borderRadius: 'var(--radius-md)', border: '1px solid var(--gray-200)' }}>
                  <div>
                    <h4 style={{ color: 'var(--primary-dark)' }}>#{alt.trainNumber} — {alt.trainName}</h4>
                    <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)' }}>
                      Operational Status: {alt.status} | Schedule: {alt.runningDays.join(', ')}
                    </span>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 'var(--font-size-sm)', fontWeight: '700', color: 'var(--success)' }}>
                      Saves {alt.timeSavedMinutes} minutes
                    </div>
                    <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                      Predicted delay: +{alt.predictedDelay} mins
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Speed Analysis & Historical Performances */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-lg)', marginBottom: 'var(--space-xl)' }} className="responsive-dashboard-row">
          {/* Speed Analysis */}
          {speedAnalysis && (
            <div style={{ background: 'var(--white)', border: '1px solid var(--gray-200)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-xl)', boxShadow: 'var(--shadow-sm)' }}>
              <h3 style={{ marginBottom: 'var(--space-md)', color: 'var(--primary)' }}>📈 Operational Speed Analysis</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                  <div style={{ background: 'var(--gray-50)', padding: '10px', borderRadius: 'var(--radius-sm)', textAlign: 'center' }}>
                    <span style={{ fontSize: '9px', color: 'var(--text-muted)', fontWeight: '700' }}>MAX SPEED</span>
                    <div style={{ fontSize: 'var(--font-size-md)', fontWeight: '800' }}>{speedAnalysis.maximumSpeed} km/h</div>
                  </div>
                  <div style={{ background: 'var(--gray-50)', padding: '10px', borderRadius: 'var(--radius-sm)', textAlign: 'center' }}>
                    <span style={{ fontSize: '9px', color: 'var(--text-muted)', fontWeight: '700' }}>AVG SPEED</span>
                    <div style={{ fontSize: 'var(--font-size-md)', fontWeight: '800' }}>{speedAnalysis.calculatedAverageSpeed} km/h</div>
                  </div>
                  <div style={{ background: 'var(--gray-50)', padding: '10px', borderRadius: 'var(--radius-sm)', textAlign: 'center' }}>
                    <span style={{ fontSize: '9px', color: 'var(--text-muted)', fontWeight: '700' }}>MIN SPEED</span>
                    <div style={{ fontSize: 'var(--font-size-md)', fontWeight: '800' }}>{speedAnalysis.minimumSpeed} km/h</div>
                  </div>
                </div>

                <div style={{ background: 'var(--gray-50)', padding: '10px', borderRadius: 'var(--radius-md)', fontSize: '0.75rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span>Speed Variation (SD):</span>
                    <span style={{ fontWeight: '600' }}>{speedAnalysis.standardDeviationVariation} km/h</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Speed Trend:</span>
                    <span style={{ fontWeight: '600', color: 'var(--primary-light)' }}>{speedAnalysis.speedTrend}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Historical Performances */}
          {historical && (
            <div style={{ background: 'var(--white)', border: '1px solid var(--gray-200)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-xl)', boxShadow: 'var(--shadow-sm)' }}>
              <h3 style={{ marginBottom: 'var(--space-md)', color: 'var(--primary)' }}>📜 Historical Delay Performance</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div style={{ background: 'var(--gray-50)', padding: '10px', borderRadius: 'var(--radius-sm)', textAlign: 'center' }}>
                    <span style={{ fontSize: '9px', color: 'var(--text-muted)', fontWeight: '700' }}>HISTORICAL AVERAGE DELAY</span>
                    <div style={{ fontSize: 'var(--font-size-md)', fontWeight: '800' }}>{historical.averageDelayMinutes} mins</div>
                  </div>
                  <div style={{ background: 'var(--gray-50)', padding: '10px', borderRadius: 'var(--radius-sm)', textAlign: 'center' }}>
                    <span style={{ fontSize: '9px', color: 'var(--text-muted)', fontWeight: '700' }}>ON-TIME PROBABILITY</span>
                    <div style={{ fontSize: 'var(--font-size-md)', fontWeight: '800', color: 'var(--success)' }}>
                      {historical.onTimePercentage}%
                    </div>
                  </div>
                </div>

                <div style={{ background: 'var(--gray-50)', padding: '10px', borderRadius: 'var(--radius-md)', fontSize: '0.75rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span>Average Halt Duration:</span>
                    <span style={{ fontWeight: '600' }}>{historical.averageHaltDurationMinutes} mins</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Completed History Runs:</span>
                    <span style={{ fontWeight: '600' }}>{historical.totalHistoricalRuns} runs</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Classes & Fare */}
        <div className="classes-section">
          <h3>💺 Classes & Fares</h3>
          <div className="classes-grid">
            {train.classes.map((cls) => (
              <div key={cls.code} className="class-card">
                <div className="class-card-code">{cls.code}</div>
                <div className="class-card-name">{cls.name}</div>
                <div className="class-card-price">₹{cls.price.toLocaleString('en-IN')}</div>
                <div className={`class-card-avail ${
                  cls.available < 5 ? 'very-low' :
                  cls.available < 20 ? 'low' : 'available'
                }`}>
                  {cls.available < 5 
                    ? `Only ${cls.available} left!` 
                    : cls.available < 20 
                    ? `${cls.available} seats left`
                    : `Available: ${cls.available}`
                  }
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
