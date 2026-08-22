import React from 'react';

export default function PerformanceChart() {
  const data = [
    { type: 'Rajdhani', percentage: 94, color: 'var(--success)' },
    { type: 'Duronto', percentage: 88, color: 'var(--primary-light)' },
    { type: 'Superfast', percentage: 82, color: 'var(--accent)' },
    { type: 'Express', percentage: 71, color: 'var(--gray-600)' }
  ];

  return (
    <div style={{ background: 'var(--white)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--gray-200)', padding: 'var(--space-xl)', boxShadow: 'var(--shadow-sm)' }}>
      <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: '700', marginBottom: 'var(--space-lg)', color: 'var(--text-primary)' }}>
        🎯 Train Type Punctuality Rate
      </h3>

      <div style={{ display: 'flex', justifyContent: 'space-around', gap: 'var(--space-md)', flexWrap: 'wrap' }}>
        {data.map((item, idx) => (
          <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-xs)', minWidth: '100px' }}>
            <div style={{ position: 'relative', width: '80px', height: '80px' }}>
              {/* Circular progress chart */}
              <svg width="80" height="80" viewBox="0 0 36 36">
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="var(--gray-200)"
                  strokeWidth="3"
                />
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke={item.color}
                  strokeWidth="3"
                  strokeDasharray={`${item.percentage}, 100`}
                />
              </svg>
              <div
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  fontSize: 'var(--font-size-sm)',
                  fontWeight: '800',
                  color: 'var(--text-primary)'
                }}
              >
                {item.percentage}%
              </div>
            </div>
            <span style={{ fontSize: 'var(--font-size-sm)', fontWeight: '700', color: 'var(--text-secondary)', marginTop: '4px' }}>
              {item.type}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
