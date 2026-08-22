import React from 'react';

export default function DelayChart() {
  const data = [
    { label: 'On Time', value: 14, color: 'var(--success)' },
    { label: '5-15m', value: 6, color: '#e6c300' },
    { label: '15-30m', value: 4, color: 'var(--accent)' },
    { label: '30m+', value: 2, color: 'var(--danger)' }
  ];

  const maxValue = Math.max(...data.map(d => d.value));

  return (
    <div style={{ background: 'var(--white)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--gray-200)', padding: 'var(--space-xl)', boxShadow: 'var(--shadow-sm)' }}>
      <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: '700', marginBottom: 'var(--space-lg)', color: 'var(--text-primary)' }}>
        📊 Delay Frequency Distribution
      </h3>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
        {data.map((item, idx) => {
          const widthPercent = (item.value / maxValue) * 100;

          return (
            <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
              <span style={{ width: '80px', fontSize: 'var(--font-size-sm)', fontWeight: '600', color: 'var(--text-secondary)' }}>
                {item.label}
              </span>
              <div style={{ flex: 1, backgroundColor: 'var(--gray-100)', height: '24px', borderRadius: '4px', overflow: 'hidden' }}>
                <div
                  style={{
                    backgroundColor: item.color,
                    width: `${widthPercent}%`,
                    height: '100%',
                    borderRadius: '4px',
                    transition: 'width 1s ease-in-out',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'flex-end',
                    paddingRight: '8px'
                  }}
                >
                  {widthPercent > 10 && (
                    <span style={{ color: item.color === '#e6c300' ? 'var(--text-primary)' : 'var(--text-inverse)', fontSize: '11px', fontWeight: '700' }}>
                      {item.value}
                    </span>
                  )}
                </div>
              </div>
              {widthPercent <= 10 && (
                <span style={{ fontSize: 'var(--font-size-sm)', fontWeight: '700', color: 'var(--text-primary)' }}>
                  {item.value}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
