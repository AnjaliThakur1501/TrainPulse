import React from 'react';

export default function DelayIndicator({ delay, status }) {
  const getStatusConfig = () => {
    switch (status) {
      case 'ON_TIME':
      case 'ON':
        return {
          color: 'var(--success)',
          bgColor: '#e8f5e9',
          label: 'On Time',
          dotClass: 'status-on-time'
        };
      case 'SLIGHT_DELAY':
        return {
          color: '#e6c300',
          bgColor: '#fffde7',
          label: `+${delay}m Delay`,
          dotClass: ''
        };
      case 'DELAYED':
        return {
          color: 'var(--accent)',
          bgColor: '#fff3e0',
          label: `+${delay}m Delayed`,
          dotClass: ''
        };
      case 'CRITICAL':
        return {
          color: 'var(--danger)',
          bgColor: '#ffebee',
          label: `+${delay}m Critical`,
          dotClass: 'status-delayed'
        };
      default:
        return {
          color: 'var(--gray-600)',
          bgColor: 'var(--gray-100)',
          label: 'Unknown',
          dotClass: ''
        };
    }
  };

  const config = getStatusConfig();

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        padding: '4px 12px',
        borderRadius: '100px',
        fontSize: '0.75rem',
        fontWeight: '700',
        color: config.color,
        backgroundColor: config.bgColor,
        border: `1px solid ${config.color}33`,
        textTransform: 'uppercase',
        letterSpacing: '0.5px'
      }}
    >
      <span
        className="status-dot"
        style={{
          width: '6px',
          height: '6px',
          borderRadius: '50%',
          backgroundColor: config.color
        }}
      ></span>
      {config.label}
    </span>
  );
}
