import React from 'react';

export default function SimulationControls({ onRun, onReset, loading }) {
  return (
    <div style={{ display: 'flex', gap: 'var(--space-md)', marginTop: 'var(--space-lg)' }}>
      <button
        onClick={onRun}
        disabled={loading}
        className="btn btn-accent btn-lg"
        style={{ flex: 2 }}
      >
        {loading ? 'Simulating Operations...' : '⚡ Run What-If Simulation'}
      </button>
      <button
        onClick={onReset}
        disabled={loading}
        className="btn btn-outline btn-lg"
        style={{ flex: 1 }}
      >
        Reset
      </button>
    </div>
  );
}
