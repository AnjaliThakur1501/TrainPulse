import React, { useState, useEffect } from 'react';
import { getAllTrains, updateTrain, updateStationTiming, getActivityHistory, logActivity, getAllStations } from '../services/trainService';

export default function Admin() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState('admin@railpulse.com');
  const [password, setPassword] = useState('admin123');
  const [loginError, setLoginError] = useState('');

  // Dashboard state
  const [activeTab, setActiveTab] = useState('overview');
  const [trains, setTrains] = useState([]);
  const [stations, setStations] = useState([]);
  const [selectedTrainId, setSelectedTrainId] = useState('');
  
  // Model accuracy monitoring state
  const [metrics, setMetrics] = useState(null);

  // Train edit states
  const [editName, setEditName] = useState('');
  const [editNumber, setEditNumber] = useState('');
  const [editType, setEditType] = useState('Superfast');
  const [editPantry, setEditPantry] = useState(false);

  // Train create states
  const [isCreatingTrain, setIsCreatingTrain] = useState(false);
  const [newTrainNumber, setNewTrainNumber] = useState('');
  const [newTrainName, setNewTrainName] = useState('');
  const [newTrainType, setNewTrainType] = useState('Superfast');
  const [newSourceStation, setNewSourceStation] = useState('');
  const [newDestStation, setNewDestStation] = useState('');
  const [newDistance, setNewDistance] = useState(500);
  const [newStationsCount, setNewStationsCount] = useState(10);
  const [newDeparture, setNewDeparture] = useState('08:00');
  const [newArrival, setNewArrival] = useState('18:00');
  const [newSpeed, setNewSpeed] = useState(60);

  // StationTiming states
  const [selectedStationCode, setSelectedStationCode] = useState('');
  const [editArrival, setEditArrival] = useState('');
  const [editDeparture, setEditDeparture] = useState('');

  // Station create states
  const [isCreatingStation, setIsCreatingStation] = useState(false);
  const [newStationCode, setNewStationCode] = useState('');
  const [newStationName, setNewStationName] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newState, setNewState] = useState('');
  const [newLat, setNewLat] = useState(25.0);
  const [newLong, setNewLong] = useState(75.0);

  // Delay management states
  const [delayInput, setDelayInput] = useState(0);
  const [editStatus, setEditStatus] = useState('On Time');

  // Logs state
  const [logs, setLogs] = useState([]);

  const API_URL = 'http://localhost:5000/api';

  useEffect(() => {
    const adminSession = sessionStorage.getItem('admin_auth');
    if (adminSession === 'true') {
      setIsAuthenticated(true);
      loadData();
    }
  }, []);

  const loadData = async () => {
    const list = getAllTrains();
    setTrains(list);
    setStations(getAllStations());
    if (list.length > 0) {
      setSelectedTrainId(list[0].id);
      loadTrainForEdit(list[0]);
    }
    setLogs(getActivityHistory());

    // Fetch monitoring metrics
    try {
      const token = localStorage.getItem('railpulse_token');
      const res = await fetch(`${API_URL}/admin/metrics`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setMetrics(data.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const loadTrainForEdit = (train) => {
    if (!train) return;
    setEditName(train.name);
    setEditNumber(train.number);
    setEditType(train.type);
    setEditPantry(train.pantryAvailable);
    setEditStatus(train.status);
    if (train.route && train.route.length > 0) {
      setSelectedStationCode(train.route[0].code);
      setEditArrival(train.route[0].arrival);
      setEditDeparture(train.route[0].departure);
    }
  };

  const handleTrainChange = (e) => {
    const id = e.target.value;
    setSelectedTrainId(id);
    const train = trains.find(t => t.id === id);
    loadTrainForEdit(train);
  };

  const handleStationChange = (e) => {
    const code = e.target.value;
    setSelectedStationCode(code);
    const train = trains.find(t => t.id === selectedTrainId);
    if (train) {
      const stop = train.route.find(r => r.code === code);
      if (stop) {
        setEditArrival(stop.arrival);
        setEditDeparture(stop.departure);
      }
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    try {
      let res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: username, password })
      });
      let resData = res.ok ? await res.json() : null;

      // Fail-safe auto registration for admin demo accounts
      if (!resData || !resData.success) {
        const regRes = await fetch(`${API_URL}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: 'System Administrator', email: username, password, role: 'admin' })
        });
        if (regRes.ok) {
          const regData = await regRes.json();
          if (regData.success) {
            resData = regData;
          }
        }
      }

      if (resData && resData.success && resData.user?.role === 'admin') {
        setIsAuthenticated(true);
        sessionStorage.setItem('admin_auth', 'true');
        localStorage.setItem('railpulse_token', resData.token);
        logActivity('Admin user logged in successfully.');
        loadData();
      } else {
        setLoginError('Invalid credentials or unauthorized role access.');
      }
    } catch (err) {
      setLoginError('Backend connection failed. Please try again.');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem('admin_auth');
    localStorage.removeItem('railpulse_token');
  };

  const handleSaveTrainDetails = async (e) => {
    e.preventDefault();
    const success = await updateTrain(selectedTrainId, {
      trainName: editName,
      trainNumber: editNumber,
      trainType: editType
    });
    if (success) {
      alert('Train details updated successfully.');
      loadData();
    }
  };

  const handleCreateTrain = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/admin/trains`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('railpulse_token')}`
        },
        body: JSON.stringify({
          trainNumber: newTrainNumber,
          trainName: newTrainName,
          trainType: newTrainType,
          sourceStation: newSourceStation,
          destinationStation: newDestStation,
          totalDistance: Number(newDistance),
          totalStations: Number(newStationsCount),
          scheduledDeparture: newDeparture,
          scheduledArrival: newArrival,
          runningDays: ['Monday', 'Wednesday', 'Friday', 'Sunday'],
          averageSpeed: Number(newSpeed)
        })
      });
      const resData = await res.json();
      if (resData.success) {
        alert('Train created successfully!');
        setIsCreatingTrain(false);
        loadData();
      } else {
        alert(resData.message || 'Failed to create train');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteTrain = async () => {
    if (window.confirm('Are you sure you want to delete this train and cascade delete all metrics?')) {
      try {
        const res = await fetch(`${API_URL}/admin/trains/${selectedTrainId}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${localStorage.getItem('railpulse_token')}` }
        });
        if (res.ok) {
          alert('Train deleted successfully.');
          loadData();
        } else {
          alert('Failed to delete train.');
        }
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleCreateStation = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/admin/stations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('railpulse_token')}`
        },
        body: JSON.stringify({
          stationCode: newStationCode,
          stationName: newStationName,
          city: newCity,
          state: newState,
          latitude: Number(newLat),
          longitude: Number(newLong)
        })
      });
      const resData = await res.json();
      if (resData.success) {
        alert('Station created successfully!');
        setIsCreatingStation(false);
        loadData();
      } else {
        alert(resData.message || 'Failed to create station');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveStationTiming = (e) => {
    e.preventDefault();
    updateStationTiming(selectedTrainId, selectedStationCode, editArrival, editDeparture);
    alert('Station timings updated locally.');
    loadData();
  };

  const handleSaveDelayAndStatus = async (e) => {
    e.preventDefault();
    let statusText = editStatus;
    if (delayInput > 0) {
      statusText = `Delayed ${delayInput} min`;
    }
    const success = await updateTrain(selectedTrainId, { status: statusText });
    if (success) {
      alert('Train status dispatched successfully.');
      loadData();
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="container" style={{ padding: '80px 0', display: 'flex', justifyContent: 'center' }}>
        <div style={{
          background: 'var(--white)',
          border: '1px solid var(--gray-300)',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-lg)',
          padding: 'var(--space-2xl)',
          maxWidth: '400px',
          width: '100%'
        }}>
          <div style={{ textAlign: 'center', marginBottom: 'var(--space-xl)' }}>
            <span style={{ fontSize: '3rem' }}>🔐</span>
            <h2 style={{ fontSize: 'var(--font-size-2xl)', fontWeight: '800', color: 'var(--primary)', marginTop: 'var(--space-sm)' }}>
              Terminal Admin Login
            </h2>
            <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)', marginTop: '4px' }}>
              RailPulse Operations Management Console
            </p>
          </div>

          {loginError && (
            <div style={{ background: '#ffebee', color: 'var(--danger)', padding: '10px', borderRadius: 'var(--radius-sm)', fontSize: '11px', marginBottom: 'var(--space-md)', fontWeight: '600' }}>
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
            <div className="form-group">
              <label className="form-label">Admin Email</label>
              <input
                type="text"
                className="form-input"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin@railpulse.com"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="admin123"
                required
              />
            </div>
            <button type="submit" className="btn btn-primary btn-lg" style={{ marginTop: 'var(--space-sm)' }}>
              Sign In to Terminal
            </button>
          </form>
          <div style={{ textAlign: 'center', marginTop: 'var(--space-md)', fontSize: '11px', color: 'var(--text-muted)' }}>
            Note: Non-existent admin credentials will automatically register.
          </div>
        </div>
      </div>
    );
  }

  const selectedTrain = trains.find(t => t.id === selectedTrainId);

  return (
    <>
      <div className="page-header">
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2>🛡️ Admin Operations Control Center</h2>
            <p>Modify schedules, manage station arrivals, and update running delays</p>
          </div>
          <button onClick={handleLogout} className="btn btn-outline btn-sm">
            🚪 Logout Session
          </button>
        </div>
      </div>

      <div className="container" style={{ paddingTop: 'var(--space-xl)', paddingBottom: 'var(--space-3xl)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', gap: 'var(--space-xl)' }} className="responsive-dashboard-row">
          
          {/* Left panel tabs */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {[
              { id: 'overview', label: '📊 Status Overview' },
              { id: 'trains', label: '🚂 Train Management' },
              { id: 'stations', label: '🚉 Station Management' },
              { id: 'timings', label: '⏰ Station Timings' },
              { id: 'delays', label: '⚠️ Delay Management' },
              { id: 'history', label: '📜 Activity History' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  border: 'none',
                  padding: '12px 16px',
                  borderRadius: 'var(--radius-md)',
                  fontSize: 'var(--font-size-sm)',
                  fontWeight: '600',
                  cursor: 'pointer',
                  textAlign: 'left',
                  background: activeTab === tab.id ? 'var(--primary)' : 'var(--white)',
                  color: activeTab === tab.id ? 'var(--text-inverse)' : 'var(--text-secondary)',
                  transition: 'all var(--transition-fast)',
                  border: '1px solid var(--gray-200)'
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Right panel sub-views */}
          <div style={{ background: 'var(--white)', border: '1px solid var(--gray-200)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-xl)', boxShadow: 'var(--shadow-sm)' }}>
            
            {/* OVERVIEW PANEL */}
            {activeTab === 'overview' && (
              <div>
                <h3 style={{ marginBottom: 'var(--space-md)', color: 'var(--primary)' }}>System Operational Status</h3>
                
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-md)', marginBottom: 'var(--space-xl)' }} className="status-grid">
                  <div style={{ background: 'var(--gray-50)', padding: 'var(--space-md)', borderRadius: 'var(--radius-md)', border: '1px solid var(--gray-200)' }}>
                    <div style={{ fontSize: 'var(--font-size-xs)', fontWeight: '700', color: 'var(--text-muted)' }}>TOTAL ACTIVE TRAINS</div>
                    <div style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--primary)' }}>{trains.length}</div>
                  </div>
                  <div style={{ background: 'var(--gray-50)', padding: 'var(--space-md)', borderRadius: 'var(--radius-md)', border: '1px solid var(--gray-200)' }}>
                    <div style={{ fontSize: 'var(--font-size-xs)', fontWeight: '700', color: 'var(--text-muted)' }}>OPERATIONAL STATIONS</div>
                    <div style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--success)' }}>{stations.length}</div>
                  </div>
                  <div style={{ background: 'var(--gray-50)', padding: 'var(--space-md)', borderRadius: 'var(--radius-md)', border: '1px solid var(--gray-200)' }}>
                    <div style={{ fontSize: 'var(--font-size-xs)', fontWeight: '700', color: 'var(--text-muted)' }}>LOGGED PREDICTIONS</div>
                    <div style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--primary-light)' }}>
                      {metrics ? metrics.predictionCount : 0}
                    </div>
                  </div>
                </div>

                {/* Model Monitoring Accuracy Metrics */}
                {metrics && metrics.mae !== null && (
                  <div style={{ background: 'var(--gray-50)', padding: 'var(--space-md)', borderRadius: 'var(--radius-md)', border: '1px solid var(--gray-200)', marginBottom: 'var(--space-lg)' }}>
                    <h4 style={{ margin: '0 0 10px 0' }}>🎯 AI Engine Accuracy Metrics</h4>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                      <div>
                        <span style={{ fontSize: '9px', color: 'var(--text-muted)', fontWeight: '700' }}>MAE (MEAN ABS ERROR)</span>
                        <div style={{ fontSize: 'var(--font-size-md)', fontWeight: '800', color: 'var(--danger)' }}>{metrics.mae} min</div>
                      </div>
                      <div>
                        <span style={{ fontSize: '9px', color: 'var(--text-muted)', fontWeight: '700' }}>RMSE (ROOT MEAN SQ ERR)</span>
                        <div style={{ fontSize: 'var(--font-size-md)', fontWeight: '800', color: 'var(--danger)' }}>{metrics.rmse} min</div>
                      </div>
                      <div>
                        <span style={{ fontSize: '9px', color: 'var(--text-muted)', fontWeight: '700' }}>STATUS</span>
                        <div style={{ fontSize: 'var(--font-size-md)', fontWeight: '800', color: 'var(--success)' }}>{metrics.status}</div>
                      </div>
                    </div>
                  </div>
                )}

                <h4 style={{ marginBottom: 'var(--space-sm)' }}>Recent Audit Logs</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {logs.slice(0, 5).map(log => (
                    <div key={log.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', borderBottom: '1px solid var(--gray-100)', paddingBottom: '4px' }}>
                      <span style={{ color: 'var(--text-primary)' }}>{log.message}</span>
                      <span style={{ color: 'var(--text-muted)' }}>{log.timestamp}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TRAIN MANAGEMENT PANEL */}
            {activeTab === 'trains' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-md)' }}>
                  <h3 style={{ color: 'var(--primary)' }}>🚂 Train Information Control</h3>
                  <button onClick={() => setIsCreatingTrain(!isCreatingTrain)} className="btn btn-outline btn-xs">
                    {isCreatingTrain ? 'Edit Train' : 'Create New Train'}
                  </button>
                </div>
                
                {isCreatingTrain ? (
                  <form onSubmit={handleCreateTrain} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                    <div className="form-group">
                      <label className="form-label">Train Number</label>
                      <input type="text" className="form-input" value={newTrainNumber} onChange={e => setNewTrainNumber(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Train Name</label>
                      <input type="text" className="form-input" value={newTrainName} onChange={e => setNewTrainName(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Train Type</label>
                      <select className="form-input" value={newTrainType} onChange={e => setNewTrainType(e.target.value)}>
                        <option value="Rajdhani">Rajdhani</option>
                        <option value="Duronto">Duronto</option>
                        <option value="Superfast">Superfast</option>
                        <option value="Express">Express</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Source Station (ID)</label>
                      <select className="form-input" value={newSourceStation} onChange={e => setNewSourceStation(e.target.value)} required>
                        <option value="">Select station</option>
                        {stations.map(s => <option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Destination Station (ID)</label>
                      <select className="form-input" value={newDestStation} onChange={e => setNewDestStation(e.target.value)} required>
                        <option value="">Select station</option>
                        {stations.map(s => <option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Total Distance (km)</label>
                      <input type="number" className="form-input" value={newDistance} onChange={e => setNewDistance(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Total Stations Stop Count</label>
                      <input type="number" className="form-input" value={newStationsCount} onChange={e => setNewStationsCount(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Scheduled Departure (HH:MM)</label>
                      <input type="text" className="form-input" value={newDeparture} onChange={e => setNewDeparture(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Scheduled Arrival (HH:MM)</label>
                      <input type="text" className="form-input" value={newArrival} onChange={e => setNewArrival(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Average Speed (km/h)</label>
                      <input type="number" className="form-input" value={newSpeed} onChange={e => setNewSpeed(e.target.value)} required />
                    </div>
                    <button type="submit" className="btn btn-primary">Create Train</button>
                  </form>
                ) : (
                  <>
                    <div className="form-group" style={{ marginBottom: 'var(--space-lg)' }}>
                      <label className="form-label">Select Target Train to Modify</label>
                      <select className="form-input" value={selectedTrainId} onChange={handleTrainChange}>
                        {trains.map(t => (
                          <option key={t.id} value={t.id}>#{t.number} — {t.name}</option>
                        ))}
                      </select>
                    </div>

                    {selectedTrain && (
                      <form onSubmit={handleSaveTrainDetails} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                        <div className="form-group">
                          <label className="form-label">Train Name</label>
                          <input type="text" className="form-input" value={editName} onChange={(e) => setEditName(e.target.value)} required />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Train Number</label>
                          <input type="text" className="form-input" value={editNumber} onChange={(e) => setEditNumber(e.target.value)} required />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Train Service Type</label>
                          <select className="form-input" value={editType} onChange={(e) => setEditType(e.target.value)}>
                            <option value="Rajdhani">Rajdhani Express</option>
                            <option value="Duronto">Duronto Express</option>
                            <option value="Superfast">Superfast Express</option>
                            <option value="Express">Express</option>
                          </select>
                        </div>
                        <div style={{ display: 'flex', gap: '10px', marginTop: 'var(--space-md)' }}>
                          <button type="submit" className="btn btn-primary">💾 Save Train Details</button>
                          <button type="button" onClick={handleDeleteTrain} className="btn btn-danger">🗑️ Delete Train</button>
                        </div>
                      </form>
                    )}
                  </>
                )}
              </div>
            )}

            {/* STATION MANAGEMENT PANEL */}
            {activeTab === 'stations' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-md)' }}>
                  <h3 style={{ color: 'var(--primary)' }}>🚉 Station Information Control</h3>
                  <button onClick={() => setIsCreatingStation(!isCreatingStation)} className="btn btn-outline btn-xs">
                    {isCreatingStation ? 'Stations List' : 'Create New Station'}
                  </button>
                </div>

                {isCreatingStation ? (
                  <form onSubmit={handleCreateStation} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                    <div className="form-group">
                      <label className="form-label">Station Code</label>
                      <input type="text" className="form-input" value={newStationCode} onChange={e => setNewStationCode(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Station Name</label>
                      <input type="text" className="form-input" value={newStationName} onChange={e => setNewStationName(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">City</label>
                      <input type="text" className="form-input" value={newCity} onChange={e => setNewCity(e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">State</label>
                      <input type="text" className="form-input" value={newState} onChange={e => setNewState(e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Latitude</label>
                      <input type="number" step="any" className="form-input" value={newLat} onChange={e => setNewLat(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Longitude</label>
                      <input type="number" step="any" className="form-input" value={newLong} onChange={e => setNewLong(e.target.value)} required />
                    </div>
                    <button type="submit" className="btn btn-primary">Create Station</button>
                  </form>
                ) : (
                  <div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '400px', overflowY: 'auto' }}>
                      {stations.map(s => (
                        <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--gray-50)', padding: '10px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--gray-200)' }}>
                          <div>
                            <span style={{ fontWeight: '800' }}>{s.code}</span> — {s.name} ({s.city}, {s.state || ''})
                          </div>
                          <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Lat: {s.latitude} / Long: {s.longitude}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* STATION TIMING PANEL */}
            {activeTab === 'timings' && (
              <div>
                <h3 style={{ marginBottom: 'var(--space-md)', color: 'var(--primary)' }}>⏰ Station-wise Timing Editor</h3>

                <div className="form-group" style={{ marginBottom: 'var(--space-md)' }}>
                  <label className="form-label">Select Train</label>
                  <select className="form-input" value={selectedTrainId} onChange={handleTrainChange}>
                    {trains.map(t => (
                      <option key={t.id} value={t.id}>#{t.number} — {t.name}</option>
                    ))}
                  </select>
                </div>

                {selectedTrain && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
                    <div className="form-group">
                      <label className="form-label">Select Station stop</label>
                      <select className="form-input" value={selectedStationCode} onChange={handleStationChange}>
                        {selectedTrain.route.map(r => (
                          <option key={r.code} value={r.code}>{r.station} ({r.code})</option>
                        ))}
                      </select>
                    </div>

                    <form onSubmit={handleSaveStationTiming} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                      <div className="form-group">
                        <label className="form-label">Scheduled Arrival Time (HH:MM or -- for origin)</label>
                        <input type="text" className="form-input" value={editArrival} onChange={(e) => setEditArrival(e.target.value)} required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Scheduled Departure Time (HH:MM or -- for destination)</label>
                        <input type="text" className="form-input" value={editDeparture} onChange={(e) => setEditDeparture(e.target.value)} required />
                      </div>
                      <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>Update Station Timings</button>
                    </form>
                  </div>
                )}
              </div>
            )}

            {/* DELAY MANAGEMENT PANEL */}
            {activeTab === 'delays' && (
              <div>
                <h3 style={{ marginBottom: 'var(--space-md)', color: 'var(--primary)' }}>⚠️ Live Delay & Status Dispatcher</h3>

                <div className="form-group" style={{ marginBottom: 'var(--space-lg)' }}>
                  <label className="form-label">Select Train</label>
                  <select className="form-input" value={selectedTrainId} onChange={handleTrainChange}>
                    {trains.map(t => (
                      <option key={t.id} value={t.id}>#{t.number} — {t.name}</option>
                    ))}
                  </select>
                </div>

                {selectedTrain && (
                  <form onSubmit={handleSaveDelayAndStatus} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                    <div className="form-group">
                      <label className="form-label">Add Route Delay (in minutes)</label>
                      <input type="number" className="form-input" min="0" max="360" value={delayInput} onChange={(e) => setDelayInput(Number(e.target.value))} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">General Operations Status</label>
                      <select className="form-input" value={editStatus} onChange={(e) => setEditStatus(e.target.value)}>
                        <option value="ON_TIME">🟢 On Time</option>
                        <option value="DELAYED">🟡 Delayed</option>
                        <option value="RUNNING">🔵 Running en route</option>
                      </select>
                    </div>
                    <button type="submit" className="btn btn-accent" style={{ alignSelf: 'flex-start' }}>⚡ Broadcast Delay Status</button>
                  </form>
                )}
              </div>
            )}

            {/* ACTIVITY HISTORY PANEL */}
            {activeTab === 'history' && (
              <div>
                <h3 style={{ marginBottom: 'var(--space-md)', color: 'var(--primary)' }}>📜 Operations Audit History Log</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {logs.map((log) => (
                    <div key={log.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', borderBottom: '1px solid var(--gray-200)' }}>
                      <div>
                        <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-primary)', fontWeight: '600' }}>🔧 Action:</span>{' '}
                        <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>{log.message}</span>
                      </div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{log.timestamp}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </>
  );
}
