import React from 'react';

export default function ComparisonCard({ route }) {
  if (!route || route.length === 0) return null;

  return (
    <div style={{ background: 'var(--white)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--gray-200)', padding: 'var(--space-xl)', boxShadow: 'var(--shadow-sm)' }}>
      <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: '700', marginBottom: 'var(--space-lg)', color: 'var(--text-primary)' }}>
        ⏱️ Station Schedule Comparison: Before vs Simulated After
      </h3>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 'var(--font-size-sm)' }}>
          <thead>
            <tr style={{ backgroundColor: 'var(--gray-50)', borderBottom: '1px solid var(--gray-200)' }}>
              <th style={{ padding: '12px 16px', fontWeight: '600', color: 'var(--text-secondary)' }}>Station Name</th>
              <th style={{ padding: '12px 16px', fontWeight: '600', color: 'var(--text-secondary)' }}>Original Time</th>
              <th style={{ padding: '12px 16px', fontWeight: '600', color: 'var(--text-secondary)' }}>Simulated ETA</th>
              <th style={{ padding: '12px 16px', fontWeight: '600', color: 'var(--text-secondary)' }}>Accumulated Delay</th>
              <th style={{ padding: '12px 16px', fontWeight: '600', color: 'var(--text-secondary)' }}>Status Impact</th>
            </tr>
          </thead>
          <tbody>
            {route.map((stop, idx) => {
              const isCritical = stop.addedDelay > 30;
              const isWarning = stop.addedDelay > 10;
              
              return (
                <tr
                  key={stop.code + idx}
                  style={{ borderBottom: idx === route.length - 1 ? 'none' : '1px solid var(--gray-200)' }}
                >
                  <td style={{ padding: '14px 16px', fontWeight: '600' }}>
                    {stop.station} <span style={{ color: 'var(--text-muted)', fontWeight: '400', fontSize: '11px' }}>({stop.code})</span>
                  </td>
                  <td style={{ padding: '14px 16px', color: 'var(--text-secondary)' }}>
                    {stop.originalTime}
                  </td>
                  <td style={{ padding: '14px 16px', color: 'var(--primary)', fontWeight: '700' }}>
                    {stop.simulatedTime}
                  </td>
                  <td style={{ padding: '14px 16px', fontWeight: '600', color: isCritical ? 'var(--danger)' : isWarning ? 'var(--accent)' : 'var(--success)' }}>
                    +{stop.addedDelay} mins
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <span
                      style={{
                        padding: '4px 10px',
                        borderRadius: '100px',
                        fontSize: '11px',
                        fontWeight: '700',
                        backgroundColor: isCritical ? '#ffebee' : isWarning ? '#fff3e0' : '#e8f5e9',
                        color: isCritical ? 'var(--danger)' : isWarning ? 'var(--accent)' : 'var(--success)',
                        textTransform: 'uppercase'
                      }}
                    >
                      {isCritical ? 'High Delay' : isWarning ? 'Moderate' : 'Stable'}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
