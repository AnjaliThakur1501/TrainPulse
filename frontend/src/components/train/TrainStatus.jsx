import { getTrainStatus } from '../../services/trainService';

export default function TrainStatus({ trainId }) {
  const status = getTrainStatus(trainId);

  if (!status) return null;

  return (
    <div className="status-card">
      <h3>📡 Live Running Status</h3>
      <div className="status-grid">
        <div className="status-item">
          <div className="status-item-label">Current Status</div>
          <div className="status-item-value">
            <span className={`status-badge ${status.status === 'On Time' ? 'status-on-time' : 'status-delayed'}`}>
              <span className="status-dot"></span>
              {status.status}
            </span>
          </div>
        </div>
        <div className="status-item">
          <div className="status-item-label">Current Station</div>
          <div className="status-item-value">{status.currentStation}</div>
        </div>
        <div className="status-item">
          <div className="status-item-label">Next Station</div>
          <div className="status-item-value">{status.nextStation}</div>
        </div>
        <div className="status-item">
          <div className="status-item-label">Delay</div>
          <div className="status-item-value" style={{
            color: status.delay !== '0 min' ? 'var(--danger)' : 'var(--success)'
          }}>
            {status.delay === '0 min' ? 'No Delay' : status.delay}
          </div>
        </div>
        <div className="status-item">
          <div className="status-item-label">Last Updated</div>
          <div className="status-item-value">{status.lastUpdated}</div>
        </div>
      </div>
    </div>
  );
}
