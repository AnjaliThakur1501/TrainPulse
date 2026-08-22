import React, { useState } from 'react';
import useETA from '../hooks/useETA';
import ETACard from '../components/eta/ETACard';
import ETATable from '../components/eta/ETATable';
import DelayChart from '../components/charts/DelayChart';
import ETATrendChart from '../components/charts/ETATrendChart';
import PerformanceChart from '../components/charts/PerformanceChart';
import DelayHeatmap from '../components/charts/DelayHeatmap';

export default function Dashboard() {
  const {
    stats,
    etaList,
    filter,
    setFilter,
    history,
    heatmap,
    loading,
    lastRefreshed,
    refreshData,
  } = useETA();

  const [alerts, setAlerts] = useState([
    { id: 1, message: '⚠️ Mughalsarai Junction (MGS): Platform 4 changes. Signal failure near Cabin B.', type: 'critical' },
    { id: 2, message: '📢 Howrah Rajdhani is running late by 15 mins due to dense fog in Northern region.', type: 'warning' },
  ]);

  return (
    <>
      <div className="page-header">
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2>📊 Control & Operations Dashboard</h2>
            <p>Real-time ETA tracking, delay statistics, and performance charts</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
            <span style={{ fontSize: '0.75rem', opacity: 0.8 }}>
              Refreshed: {lastRefreshed.toLocaleTimeString('en-IN')}
            </span>
            <button
              onClick={refreshData}
              disabled={loading}
              className="btn btn-accent btn-sm"
            >
              {loading ? 'Refreshing...' : '🔄 Force Refresh'}
            </button>
          </div>
        </div>
      </div>

      <div className="container" style={{ paddingTop: 'var(--space-xl)', paddingBottom: 'var(--space-3xl)' }}>
        {/* Alerts Row */}
        {alerts.length > 0 && (
          <div style={{ marginBottom: 'var(--space-lg)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {alerts.map(a => (
              <div
                key={a.id}
                style={{
                  background: a.type === 'critical' ? '#ffebee' : '#fff3e0',
                  color: a.type === 'critical' ? 'var(--danger)' : 'var(--accent-dark)',
                  border: `1px solid ${a.type === 'critical' ? 'var(--danger)' : 'var(--accent)'}50`,
                  padding: '12px 16px',
                  borderRadius: 'var(--radius-md)',
                  fontSize: 'var(--font-size-sm)',
                  fontWeight: '600',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <span>{a.message}</span>
                <button
                  onClick={() => setAlerts(alerts.filter(x => x.id !== a.id))}
                  style={{ background: 'none', border: 'none', color: 'inherit', fontWeight: 'bold', cursor: 'pointer' }}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}

        {/* ETACards Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 'var(--space-md)',
          marginBottom: 'var(--space-xl)'
        }}>
          <ETACard title="On Time Trains" value={stats.onTimeCount} type="success" icon="🟢" />
          <ETACard title="Delayed Trains" value={stats.delayedCount} type="warning" icon="🟡" />
          <ETACard title="Critical Delay" value={stats.criticalCount} type="danger" icon="🔴" />
          <ETACard title="Avg Route Delay" value={`${stats.avgDelayMins}m`} type="primary" icon="⏱️" />
        </div>

        {/* Primary Row: Charts & Trends */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1.2fr 1fr',
          gap: 'var(--space-lg)',
          marginBottom: 'var(--space-xl)'
        }} className="responsive-dashboard-row">
          <ETATrendChart history={history} />
          <DelayChart />
        </div>

        {/* Secondary Row: Heatmap & Performance */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1.2fr 1fr',
          gap: 'var(--space-lg)',
          marginBottom: 'var(--space-xl)'
        }} className="responsive-dashboard-row">
          <DelayHeatmap data={heatmap} />
          <PerformanceChart />
        </div>

        {/* Station-wise ETA List */}
        <div style={{ marginBottom: 'var(--space-xl)' }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 'var(--space-md)'
          }} className="responsive-table-header">
            <h3 style={{ fontSize: 'var(--font-size-xl)', fontWeight: '700' }}>🚉 Operational Overview</h3>
            
            {/* Table Filters */}
            <div style={{
              display: 'flex',
              gap: '6px',
              background: 'var(--gray-200)',
              padding: '4px',
              borderRadius: 'var(--radius-md)'
            }}>
              {[
                { label: 'All', value: 'ALL' },
                { label: 'On Time', value: 'ON_TIME' },
                { label: 'Delayed', value: 'DELAYED' },
                { label: 'Critical', value: 'CRITICAL' }
              ].map(opt => (
                <button
                  key={opt.value}
                  onClick={() => setFilter(opt.value)}
                  style={{
                    border: 'none',
                    padding: '6px 12px',
                    borderRadius: '4px',
                    fontSize: 'var(--font-size-xs)',
                    fontWeight: '600',
                    cursor: 'pointer',
                    background: filter === opt.value ? 'var(--white)' : 'transparent',
                    color: filter === opt.value ? 'var(--primary)' : 'var(--text-secondary)',
                    boxShadow: filter === opt.value ? 'var(--shadow-sm)' : 'none',
                    transition: 'all var(--transition-fast)'
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <ETATable list={etaList} />
        </div>
      </div>
    </>
  );
}
