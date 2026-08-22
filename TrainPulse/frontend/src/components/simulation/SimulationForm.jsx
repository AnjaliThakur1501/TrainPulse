import React from 'react';

export default function SimulationForm({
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
  trains,
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
      {/* Train Selection */}
      <div className="form-group">
        <label className="form-label">Select Train</label>
        <select
          className="form-input"
          value={trainId}
          onChange={(e) => setTrainId(e.target.value)}
          style={{ cursor: 'pointer' }}
        >
          {trains.map((t) => (
            <option key={t.id} value={t.id}>
              #{t.number} — {t.name} ({t.from.code} to {t.to.code})
            </option>
          ))}
        </select>
      </div>

      {/* Initial Delay Input */}
      <div className="form-group">
        <label className="form-label">Initial Delay (minutes)</label>
        <input
          type="number"
          className="form-input"
          min="0"
          max="360"
          value={initialDelay}
          onChange={(e) => setInitialDelay(Number(e.target.value))}
        />
      </div>

      {/* Weather Condition */}
      <div className="form-group">
        <label className="form-label">Weather Condition</label>
        <select
          className="form-input"
          value={weather}
          onChange={(e) => setWeather(e.target.value)}
          style={{ cursor: 'pointer' }}
        >
          <option value="Clear">Clear / Normal</option>
          <option value="Rain">Rainy (1.25x Delay)</option>
          <option value="Fog">Foggy (1.6x Delay)</option>
          <option value="Storm">Storm / Monsoon (2.0x Delay)</option>
        </select>
      </div>

      {/* Passenger Load */}
      <div className="form-group">
        <label className="form-label">Passenger Load</label>
        <select
          className="form-input"
          value={passengerLoad}
          onChange={(e) => setPassengerLoad(e.target.value)}
          style={{ cursor: 'pointer' }}
        >
          <option value="Low">Low / Off-season</option>
          <option value="Medium">Medium / Normal</option>
          <option value="High">High / Festival Rush (1.3x Delay)</option>
        </select>
      </div>

      {/* Track Condition */}
      <div className="form-group">
        <label className="form-label">Track Condition</label>
        <select
          className="form-input"
          value={trackCondition}
          onChange={(e) => setTrackCondition(e.target.value)}
          style={{ cursor: 'pointer' }}
        >
          <option value="Normal">Normal</option>
          <option value="Maintenance">Maintenance Work (1.4x Delay)</option>
          <option value="Construction">Construction/Speed Rest. (1.8x Delay)</option>
        </select>
      </div>
    </div>
  );
}
