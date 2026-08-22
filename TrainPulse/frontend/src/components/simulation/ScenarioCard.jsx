import React from 'react';

const presetScenarios = [
  {
    title: "❄️ Foggy Winter Morning",
    desc: "Simulates northern foggy weather conditions (+60% delay rate)",
    config: { initialDelay: 45, weather: "Fog", passengerLoad: "Medium", trackCondition: "Normal" }
  },
  {
    title: "⛈️ Monsoon Torrential Rain",
    desc: "Simulates signal issues & heavy rain tracks (+100% delay rate)",
    config: { initialDelay: 30, weather: "Storm", passengerLoad: "Medium", trackCondition: "Normal" }
  },
  {
    title: "🎆 Festival Passenger Rush",
    desc: "Simulates Diwali/Holi rush times (+30% delay rate)",
    config: { initialDelay: 15, weather: "Clear", passengerLoad: "High", trackCondition: "Normal" }
  },
  {
    title: "🚧 Section Track Upgrades",
    desc: "Simulates local maintenance/speed limits (+40% delay rate)",
    config: { initialDelay: 20, weather: "Clear", passengerLoad: "Medium", trackCondition: "Maintenance" }
  }
];

export default function ScenarioCard({ onSelect }) {
  return (
    <div style={{ background: 'var(--white)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--gray-200)', padding: 'var(--space-xl)', boxShadow: 'var(--shadow-sm)' }}>
      <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: '700', marginBottom: 'var(--space-md)', color: 'var(--text-primary)' }}>
        ⚡ Operations Preset Scenarios
      </h3>
      <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)', marginBottom: 'var(--space-lg)' }}>
        Quick-load pre-configured railway situational scenarios.
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
        {presetScenarios.map((scen, idx) => (
          <div
            key={idx}
            onClick={() => onSelect(scen.config)}
            style={{
              padding: 'var(--space-md)',
              border: '1px solid var(--gray-200)',
              borderRadius: 'var(--radius-md)',
              cursor: 'pointer',
              transition: 'all var(--transition-fast)'
            }}
            className="table-row-hover"
          >
            <h4 style={{ fontSize: 'var(--font-size-sm)', fontWeight: '700', color: 'var(--primary)', marginBottom: '2px' }}>
              {scen.title}
            </h4>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              {scen.desc}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
