import React from 'react';

export default function SimulationResult({ result }) {
  if (!result) return null;

  const { trainNumber, trainName, metrics } = result;

  return (
    <div style={{ background: '#f8f9fa', border: '1px solid var(--gray-300)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-xl)' }}>
      <h3 style={{ fontSize: 'var(--font-size-xl)', fontWeight: '700', marginBottom: 'var(--space-md)', color: 'var(--primary)' }}>
        ⚡ Simulation Predictions: #{trainNumber}
      </h3>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)', marginBottom: 'var(--space-lg)' }} className="status-grid">
        <div style={{ background: 'var(--white)', padding: 'var(--space-md)', borderRadius: 'var(--radius-md)', border: '1px solid var(--gray-200)' }}>
          <div style={{ fontSize: 'var(--font-size-xs)', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
            Base Delay Input
          </div>
          <div style={{ fontSize: 'var(--font-size-xl)', fontWeight: '800', color: 'var(--text-primary)' }}>
            {result.inputs.initialDelay} mins
          </div>
        </div>

        <div style={{ background: 'var(--white)', padding: 'var(--space-md)', borderRadius: 'var(--radius-md)', border: '1px solid var(--gray-200)' }}>
          <div style={{ fontSize: 'var(--font-size-xs)', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
            Cumulative Delay Factor
          </div>
          <div style={{ fontSize: 'var(--font-size-xl)', fontWeight: '800', color: 'var(--accent)' }}>
            {metrics.combinedMultiplier}x
          </div>
        </div>

        <div style={{ background: 'var(--white)', padding: 'var(--space-md)', borderRadius: 'var(--radius-md)', border: '1px solid var(--gray-200)' }}>
          <div style={{ fontSize: 'var(--font-size-xs)', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
            Predicted Final Delay
          </div>
          <div style={{ fontSize: 'var(--font-size-xl)', fontWeight: '800', color: 'var(--danger)' }}>
            +{metrics.predictedTotalDelay} mins 🔴
          </div>
        </div>

        <div style={{ background: 'var(--white)', padding: 'var(--space-md)', borderRadius: 'var(--radius-md)', border: '1px solid var(--gray-200)' }}>
          <div style={{ fontSize: 'var(--font-size-xs)', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
            Added Cumulative Delay
          </div>
          <div style={{ fontSize: 'var(--font-size-xl)', fontWeight: '800', color: 'var(--text-primary)' }}>
            +{metrics.netAddedDelay} mins
          </div>
        </div>
      </div>

      <div style={{ background: 'var(--white)', padding: 'var(--space-md)', borderRadius: 'var(--radius-md)', border: '1px solid var(--gray-200)' }}>
        <h4 style={{ fontSize: 'var(--font-size-sm)', fontWeight: '700', color: 'var(--primary)', marginBottom: '8px' }}>
          💡 AI Operational Summary
        </h4>
        <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
          Simulating a {result.inputs.initialDelay}-minute initial delay on #{trainNumber} ({trainName}) under <b>{result.inputs.weather}</b> weather, <b>{result.inputs.passengerLoad}</b> passenger density, and <b>{result.inputs.trackCondition}</b> track environment triggers an expected total destination delay of <b>{metrics.predictedTotalDelay} minutes</b>. Dispatch teams should review route schedules and prioritize green-signal alignments.
        </p>
      </div>
    </div>
  );
}
