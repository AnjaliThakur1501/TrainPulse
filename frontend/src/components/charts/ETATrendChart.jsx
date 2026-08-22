import React from 'react';

export default function ETATrendChart({ history }) {
  const points = history.map((item, index) => {
    const x = 50 + index * 80;
    const y = 180 - item.avgDelay * 4; // Map delay value to SVG y coord
    return { x, y, label: item.time, val: item.avgDelay };
  });

  const pathD = points.reduce((acc, p, idx) => {
    return idx === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`;
  }, '');

  return (
    <div style={{ background: 'var(--white)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--gray-200)', padding: 'var(--space-xl)', boxShadow: 'var(--shadow-sm)' }}>
      <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: '700', marginBottom: 'var(--space-lg)', color: 'var(--text-primary)' }}>
        📈 Hourly Average Delay Trend
      </h3>

      <div style={{ position: 'relative', width: '100%', overflowX: 'auto' }}>
        <svg viewBox="0 0 580 220" style={{ width: '100%', minWidth: '500px', height: 'auto' }}>
          {/* Grid lines */}
          <line x1="50" y1="20" x2="530" y2="20" stroke="var(--gray-200)" strokeDasharray="4" />
          <line x1="50" y1="60" x2="530" y2="60" stroke="var(--gray-200)" strokeDasharray="4" />
          <line x1="50" y1="100" x2="530" y2="100" stroke="var(--gray-200)" strokeDasharray="4" />
          <line x1="50" y1="140" x2="530" y2="140" stroke="var(--gray-200)" strokeDasharray="4" />
          <line x1="50" y1="180" x2="530" y2="180" stroke="var(--gray-300)" strokeWidth="2" />

          {/* Y Axis Labels */}
          <text x="15" y="25" fill="var(--text-secondary)" fontSize="10" fontWeight="600">40m</text>
          <text x="15" y="65" fill="var(--text-secondary)" fontSize="10" fontWeight="600">30m</text>
          <text x="15" y="105" fill="var(--text-secondary)" fontSize="10" fontWeight="600">20m</text>
          <text x="15" y="145" fill="var(--text-secondary)" fontSize="10" fontWeight="600">10m</text>
          <text x="15" y="185" fill="var(--text-secondary)" fontSize="10" fontWeight="600">0m</text>

          {/* Trend Line */}
          <path
            d={pathD}
            fill="none"
            stroke="var(--primary)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Points */}
          {points.map((p, idx) => (
            <g key={idx}>
              <circle
                cx={p.x}
                cy={p.y}
                r="6"
                fill="var(--accent)"
                stroke="var(--white)"
                strokeWidth="2"
                style={{ cursor: 'pointer' }}
              />
              <text x={p.x} y={p.y - 12} fill="var(--text-primary)" fontSize="11" fontWeight="700" textAnchor="middle">
                {p.val}m
              </text>
              <text x={p.x} y="205" fill="var(--text-secondary)" fontSize="11" fontWeight="600" textAnchor="middle">
                {p.label}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}
