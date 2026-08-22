import React from 'react';

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const hours = ['00:00', '03:00', '06:00', '09:00', '12:00', '15:00', '18:00', '21:00'];

export default function DelayHeatmap({ data }) {
  const getColor = (val) => {
    if (val < 10) return '#e8f5e9'; // Light Green
    if (val < 20) return '#fffde7'; // Light Yellow
    if (val < 35) return '#fff3e0'; // Light Orange
    return '#ffebee';             // Light Red
  };

  const getTextColor = (val) => {
    if (val < 10) return 'var(--success)';
    if (val < 20) return '#b29300';
    if (val < 35) return 'var(--accent)';
    return 'var(--danger)';
  };

  return (
    <div style={{ background: 'var(--white)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--gray-200)', padding: 'var(--space-xl)', boxShadow: 'var(--shadow-sm)' }}>
      <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: '700', marginBottom: 'var(--space-lg)', color: 'var(--text-primary)' }}>
        🔥 Delay Intensity Heatmap (mins)
      </h3>

      <div style={{ overflowX: 'auto' }}>
        <div style={{ minWidth: '460px' }}>
          {/* Header Row */}
          <div style={{ display: 'flex', marginBottom: '6px' }}>
            <div style={{ width: '48px' }} />
            {hours.map((h, i) => (
              <div key={i} style={{ flex: 1, textAlign: 'center', fontSize: '10px', fontWeight: '700', color: 'var(--text-secondary)' }}>
                {h}
              </div>
            ))}
          </div>

          {/* Grid Rows */}
          {days.map((day, rIdx) => (
            <div key={rIdx} style={{ display: 'flex', gap: '6px', marginBottom: '6px', alignItems: 'center' }}>
              <div style={{ width: '48px', fontSize: '11px', fontWeight: '700', color: 'var(--text-secondary)' }}>
                {day}
              </div>
              {hours.map((_, cIdx) => {
                const val = data[rIdx]?.[cIdx] || 0;
                return (
                  <div
                    key={cIdx}
                    style={{
                      flex: 1,
                      height: '32px',
                      backgroundColor: getColor(val),
                      borderRadius: '4px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '11px',
                      fontWeight: '800',
                      color: getTextColor(val),
                      border: `1px solid ${getTextColor(val)}15`
                    }}
                    title={`${day} at ${hours[cIdx]} delay: ${val} mins`}
                  >
                    {val}m
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
