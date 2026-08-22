import React, { useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell,
  ReferenceLine
} from 'recharts';
import { AlertTriangle, BarChart3, LineChart as LineChartIcon } from 'lucide-react';

/**
 * Custom Tooltip for Delay Chart
 */
const CustomDelayTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-slate-900/95 backdrop-blur-md border border-slate-700/80 p-3.5 rounded-xl shadow-2xl text-xs space-y-2 min-w-[220px]">
        <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
          <span className="font-bold text-white text-sm">{data.station}</span>
          <span className="text-[10px] font-mono bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded">
            {data.distanceKm} km
          </span>
        </div>

        <div className="space-y-1 pt-0.5">
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Station Delay:</span>
            <span className={`font-mono font-bold ${
              data.delay === 0 ? 'text-emerald-400' : 'text-amber-400'
            }`}>
              +{data.delay} mins
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-400">Scheduled:</span>
            <span className="font-mono text-slate-200">{data.scheduledTime}</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-400">Predicted:</span>
            <span className="font-mono text-amber-300 font-bold">{data.predictedTime}</span>
          </div>

          <div className="flex items-center justify-between pt-1 border-t border-slate-800 text-[11px]">
            <span className="text-slate-400">Status:</span>
            <span className="capitalize font-semibold text-slate-200">{data.status}</span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

export default function DelayChart({ data = [], className = "" }) {
  const [viewMode, setViewMode] = useState('bar'); // 'bar' | 'trend'

  // Colors based on delay severity
  const getBarColor = (delay) => {
    if (delay === 0) return '#10b981'; // emerald-500
    if (delay <= 7) return '#38bdf8'; // sky-400
    if (delay <= 12) return '#f59e0b'; // amber-500
    return '#ef4444'; // red-500
  };

  const maxDelay = Math.max(...data.map(d => d.delay || 0), 15);

  return (
    <div className={`bg-slate-900/70 backdrop-blur-md border border-slate-800/80 rounded-2xl p-4 sm:p-5 flex flex-col shadow-xl ${className}`}>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-amber-500/10 border border-amber-500/30 rounded-lg text-amber-400">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-white tracking-wide">
              {viewMode === 'bar' ? 'Station-Wise Delay Analysis' : 'Cumulative Delay Trend Over Route'}
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            {viewMode === 'bar'
              ? 'Delay magnitude at each stop across Northern Railway corridor'
              : 'Progression curve of accumulated delay along the 266 km track'}
          </p>
        </div>

        {/* View Toggle */}
        <div className="flex items-center bg-slate-950/80 p-0.5 rounded-lg border border-slate-800">
          <button
            onClick={() => setViewMode('bar')}
            className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md transition-all ${
              viewMode === 'bar'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Station Bars</span>
          </button>
          <button
            onClick={() => setViewMode('trend')}
            className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md transition-all ${
              viewMode === 'trend'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <LineChartIcon className="w-3.5 h-3.5" />
            <span>Route Trend</span>
          </button>
        </div>
      </div>

      {/* Chart Area */}
      <div className="w-full h-[300px] sm:h-[340px] relative">
        <ResponsiveContainer width="100%" height="100%">
          {viewMode === 'bar' ? (
            <BarChart
              data={data}
              margin={{ top: 15, right: 20, left: -15, bottom: 10 }}
            >
              <defs>
                <linearGradient id="barGlow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.9} />
                  <stop offset="100%" stopColor="#f59e0b" stopOpacity={0.3} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
              <XAxis
                dataKey="stationCode"
                stroke="#94a3b8"
                tick={{ fill: '#cbd5e1', fontSize: 12, fontWeight: 600 }}
                tickLine={{ stroke: '#475569' }}
              />
              <YAxis
                stroke="#94a3b8"
                unit="m"
                domain={[0, maxDelay + 5]}
                tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'monospace' }}
                tickLine={{ stroke: '#475569' }}
              />
              <Tooltip content={<CustomDelayTooltip />} />
              <Legend
                verticalAlign="top"
                align="right"
                wrapperStyle={{ paddingBottom: '12px', fontSize: '12px' }}
                formatter={() => <span className="text-slate-300 font-medium">Delay (Minutes)</span>}
              />
              <ReferenceLine y={0} stroke="#475569" />
              <ReferenceLine y={10} stroke="#f59e0b" strokeDasharray="3 3" label={{ value: '10m Threshold', fill: '#f59e0b', fontSize: 10, position: 'insideTopRight' }} />
              <Bar dataKey="delay" name="Delay (Minutes)" radius={[6, 6, 0, 0]}>
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={getBarColor(entry.delay)} />
                ))}
              </Bar>
            </BarChart>
          ) : (
            <AreaChart
              data={data}
              margin={{ top: 15, right: 20, left: -15, bottom: 10 }}
            >
              <defs>
                <linearGradient id="delayAreaGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
              <XAxis
                dataKey="stationCode"
                stroke="#94a3b8"
                tick={{ fill: '#cbd5e1', fontSize: 12, fontWeight: 600 }}
                tickLine={{ stroke: '#475569' }}
              />
              <YAxis
                stroke="#94a3b8"
                unit="m"
                domain={[0, maxDelay + 5]}
                tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'monospace' }}
                tickLine={{ stroke: '#475569' }}
              />
              <Tooltip content={<CustomDelayTooltip />} />
              <Legend
                verticalAlign="top"
                align="right"
                wrapperStyle={{ paddingBottom: '12px', fontSize: '12px' }}
                formatter={() => <span className="text-slate-300 font-medium">Cumulative Corridor Delay</span>}
              />
              <Area
                type="monotone"
                dataKey="delay"
                name="Cumulative Delay (mins)"
                stroke="#ef4444"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#delayAreaGradient)"
              />
              <Line
                type="monotone"
                dataKey="delay"
                stroke="#f87171"
                strokeWidth={3}
                dot={{ r: 5, fill: '#ef4444', strokeWidth: 2, stroke: '#ffffff' }}
                activeDot={{ r: 7, fill: '#f87171' }}
              />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* Legend Badges */}
      <div className="mt-2 pt-2.5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> 0m (On Time)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-400"></span> 1-7m (Minor)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span> 8-12m (Moderate)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span> &gt;12m (High)
          </span>
        </div>

        <span className="font-mono text-slate-300">
          Max Delay Point: <strong className="text-amber-400">CDG (+15 mins)</strong>
        </span>
      </div>
    </div>
  );
}
