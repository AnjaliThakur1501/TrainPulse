import { useNavigate } from 'react-router-dom';

function getTypeBadgeClass(type) {
  switch (type?.toLowerCase()) {
    case 'rajdhani': return 'badge-rajdhani';
    case 'duronto': return 'badge-duronto';
    case 'superfast': return 'badge-superfast';
    default: return 'badge-express';
  }
}

export default function TrainCard({ train }) {
  const navigate = useNavigate();

  return (
    <div className="train-card animate-in" onClick={() => navigate(`/train/${train.id}`)}>
      {/* Header */}
      <div className="train-card-header">
        <div className="train-name-section">
          <span className="train-number">#{train.number}</span>
          <span className="train-name">{train.name}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span className={`train-type-badge ${getTypeBadgeClass(train.type)}`}>
            {train.type}
          </span>
          <span className={`status-badge ${train.status === 'On Time' ? 'status-on-time' : 'status-delayed'}`}>
            <span className="status-dot"></span>
            {train.status}
          </span>
        </div>
      </div>

      {/* Body: Times */}
      <div className="train-card-body">
        <div className="train-time-block">
          <div className="train-time">{train.from.departure}</div>
          <div className="train-station-label">
            <span className="train-station-code">{train.from.code}</span> — {train.from.name}
          </div>
        </div>

        <div className="train-duration-block">
          <span className="train-duration">{train.duration}</span>
          <div className="train-duration-line"></div>
          <span className="train-days">
            Runs: {train.daysOfRun.join(', ')}
          </span>
        </div>

        <div className="train-time-block">
          <div className="train-time">{train.to.arrival}</div>
          <div className="train-station-label">
            <span className="train-station-code">{train.to.code}</span> — {train.to.name}
          </div>
        </div>
      </div>

      {/* Footer: Classes */}
      <div className="train-card-footer">
        {train.classes.map((cls) => (
          <div className="class-chip" key={cls.code}>
            <span className="class-chip-code">{cls.code}</span>
            <span className="class-chip-price">₹{cls.price.toLocaleString('en-IN')}</span>
            <span className={`class-chip-avail ${cls.available < 10 ? 'low' : ''}`}>
              {cls.available < 10 ? `${cls.available} left` : `Avl ${cls.available}`}
            </span>
          </div>
        ))}
        {train.pantryAvailable && (
          <span className="pantry-badge" style={{ alignSelf: 'center', marginLeft: 'auto' }}>
            🍽️ Pantry Available
          </span>
        )}
      </div>
    </div>
  );
}
