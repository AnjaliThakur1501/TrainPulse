export default function TrainDetailsComponent({ train }) {
  if (!train) return null;

  return (
    <div className="details-header">
      <div className="details-header-top">
        <div className="details-train-info">
          <h2>{train.name}</h2>
          <div className="details-train-meta">
            <span className="train-number">#{train.number}</span>
            <span className={`train-type-badge ${
              train.type === 'Rajdhani' ? 'badge-rajdhani' :
              train.type === 'Duronto' ? 'badge-duronto' :
              'badge-superfast'
            }`}>
              {train.type}
            </span>
            <span className={`status-badge ${train.status === 'On Time' ? 'status-on-time' : 'status-delayed'}`}>
              <span className="status-dot"></span>
              {train.status}
            </span>
            {train.pantryAvailable && (
              <span className="pantry-badge">🍽️ Pantry</span>
            )}
          </div>
        </div>
        <div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Runs: {train.daysOfRun.join(', ')}
          </span>
        </div>
      </div>

      <div className="details-journey">
        <div className="details-station">
          <div className="details-station-time">{train.from.departure}</div>
          <div className="details-station-name">
            <span className="details-station-code">{train.from.code}</span> — {train.from.name}
          </div>
        </div>

        <div className="details-journey-line">
          <div className="details-journey-duration">{train.duration}</div>
          <div className="journey-track">
            <div className="journey-track-dot"></div>
          </div>
        </div>

        <div className="details-station">
          <div className="details-station-time">{train.to.arrival}</div>
          <div className="details-station-name">
            <span className="details-station-code">{train.to.code}</span> — {train.to.name}
          </div>
        </div>
      </div>
    </div>
  );
}
