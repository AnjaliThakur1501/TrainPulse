import React from 'react';
import DelayIndicator from './DelayIndicator';

export default function StationTimeline({ route }) {
  if (!route || route.length === 0) return null;

  return (
    <div style={{ background: 'var(--white)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--gray-200)', padding: 'var(--space-xl)', boxShadow: 'var(--shadow-sm)' }}>
      <h3 style={{ fontSize: 'var(--font-size-xl)', fontWeight: '700', marginBottom: 'var(--space-lg)', color: 'var(--text-primary)' }}>
        📍 Live Station Timeline
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {route.map((stop, idx) => {
          const isFirst = idx === 0;
          const isLast = idx === route.length - 1;
          const isPassed = idx < Math.floor(route.length / 2);
          const isCurrent = idx === Math.floor(route.length / 2);

          return (
            <div
              key={stop.code + idx}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-md)',
                position: 'relative',
                padding: 'var(--space-sm) 0'
              }}
            >
              {/* Timeline Line */}
              {!isLast && (
                <div
                  style={{
                    position: 'absolute',
                    left: '19px',
                    top: '32px',
                    bottom: '-12px',
                    width: '3px',
                    backgroundColor: isPassed ? 'var(--primary)' : 'var(--gray-300)',
                    zIndex: 1
                  }}
                />
              )}

              {/* Station Dot */}
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  backgroundColor: isCurrent ? 'var(--accent)' : isPassed ? 'var(--primary)' : 'var(--white)',
                  border: `3px solid ${isCurrent ? 'var(--accent)' : isPassed ? 'var(--primary)' : 'var(--gray-400)'}`,
                  color: isPassed || isCurrent ? 'var(--white)' : 'var(--text-secondary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: '700',
                  fontSize: '0.85rem',
                  zIndex: 2,
                  boxShadow: isCurrent ? '0 0 0 4px rgba(230, 81, 0, 0.2)' : 'none'
                }}
              >
                {idx + 1}
              </div>

              {/* Station details */}
              <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h4 style={{ fontSize: 'var(--font-size-base)', fontWeight: '700', color: isCurrent ? 'var(--accent)' : 'var(--text-primary)' }}>
                    {stop.station}
                  </h4>
                  <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)' }}>
                    Scheduled: {stop.arrival === '--' ? stop.departure : stop.arrival} · Expected: {stop.eta}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
                  <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)' }}>
                    {stop.distance > 0 ? `${stop.distance} km` : 'Origin'}
                  </span>
                  <DelayIndicator delay={stop.delay} status={stop.status} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
