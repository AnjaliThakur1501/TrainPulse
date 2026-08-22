import React from 'react';

export default function ETACard({ title, value, type, icon }) {
  const getColors = () => {
    switch (type) {
      case 'success':
        return { border: 'var(--success)', text: 'var(--success)', bg: '#e8f5e9' };
      case 'warning':
        return { border: 'var(--accent)', text: 'var(--accent)', bg: '#fff3e0' };
      case 'danger':
        return { border: 'var(--danger)', text: 'var(--danger)', bg: '#ffebee' };
      default:
        return { border: 'var(--primary)', text: 'var(--primary)', bg: '#eef2ff' };
    }
  };

  const colors = getColors();

  return (
    <div
      style={{
        background: 'var(--white)',
        borderLeft: `5px solid ${colors.border}`,
        borderRadius: 'var(--radius-lg)',
        padding: 'var(--space-lg)',
        boxShadow: 'var(--shadow-sm)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        transition: 'transform var(--transition-fast), box-shadow var(--transition-fast)',
        cursor: 'default',
        border: '1px solid var(--gray-200)',
        borderLeftWidth: '5px'
      }}
      className="eta-card-hover"
    >
      <div>
        <div style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '4px' }}>
          {title}
        </div>
        <div style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--text-primary)', lineHeight: '1.1' }}>
          {value}
        </div>
      </div>
      <div
        style={{
          width: '48px',
          height: '48px',
          borderRadius: '50%',
          backgroundColor: colors.bg,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '1.5rem',
          color: colors.text
        }}
      >
        {icon}
      </div>
    </div>
  );
}
