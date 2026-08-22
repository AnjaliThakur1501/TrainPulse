import React from 'react';
import DelayIndicator from './DelayIndicator';

export default function ETATable({ list }) {
  return (
    <div style={{ background: 'var(--white)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--gray-200)', overflow: 'hidden', boxShadow: 'var(--shadow-sm)' }}>
      <div style={{ padding: 'var(--space-md) var(--space-lg)', borderBottom: '1px solid var(--gray-200)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h4 style={{ fontSize: 'var(--font-size-base)', fontWeight: '700', color: 'var(--text-primary)' }}>
          🚉 Station-wise Live ETA
        </h4>
        <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)' }}>
          {list.length} station{list.length !== 1 ? 's' : ''} monitored
        </span>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 'var(--font-size-sm)' }}>
          <thead>
            <tr style={{ backgroundColor: 'var(--gray-50)', borderBottom: '1px solid var(--gray-200)' }}>
              <th style={{ padding: '12px 16px', fontWeight: '600', color: 'var(--text-secondary)' }}>Station Name</th>
              <th style={{ padding: '12px 16px', fontWeight: '600', color: 'var(--text-secondary)' }}>Scheduled Arrival</th>
              <th style={{ padding: '12px 16px', fontWeight: '600', color: 'var(--text-secondary)' }}>Expected Arrival (ETA)</th>
              <th style={{ padding: '12px 16px', fontWeight: '600', color: 'var(--text-secondary)' }}>Status / Delay</th>
              <th style={{ padding: '12px 16px', fontWeight: '600', color: 'var(--text-secondary)' }}>Platform</th>
            </tr>
          </thead>
          <tbody>
            {list.map((item, index) => (
              <tr
                key={item.code + index}
                style={{
                  borderBottom: index === list.length - 1 ? 'none' : '1px solid var(--gray-200)',
                  transition: 'background var(--transition-fast)'
                }}
                className="table-row-hover"
              >
                <td style={{ padding: '14px 16px', fontWeight: '600', color: 'var(--text-primary)' }}>
                  {item.station} <span style={{ color: 'var(--text-muted)', fontWeight: '400', fontSize: 'var(--font-size-xs)' }}>({item.code})</span>
                </td>
                <td style={{ padding: '14px 16px', color: 'var(--text-secondary)' }}>{item.scheduled}</td>
                <td style={{ padding: '14px 16px', color: 'var(--primary)', fontWeight: '600' }}>{item.eta}</td>
                <td style={{ padding: '14px 16px' }}>
                  <DelayIndicator delay={item.delay} status={item.status} />
                </td>
                <td style={{ padding: '14px 16px', color: 'var(--text-secondary)' }}>
                  PF: {item.platforms}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
