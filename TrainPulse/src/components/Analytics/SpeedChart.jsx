import React, { useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine
} from 'recharts';
import { Gauge, Zap, Activity } from 'lucide-react';
import { MOCK_SPEED_HISTORY } from '../../data/mockRoute';

/**
 * Custom Tooltip for Speed Profile
 */
const CustomSpeedTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-slate-900/95 backdrop-blur-md border border-slate-700/80 p-3.5 rounded-xl shadow-2xl text-xs space-y-2 min-w-[220px]">
        <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
          <span className="font-bold text-white text-sm">{data.section}</span>
          <span className="text-[10px] font-mono bg-cyan-950 text-cyan-300 border border-cyan-800/60 px-1.5 py-0.5 rounded">
            {data.time}
          </span>
        </div>

        <div className="space-y-1 pt-0.5">
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Current Velocity:</span>
            <span className="font-mono text-cyan-300 font-extrabold text-sm">{data.speed} km/h</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-400">Section Limit:</span>
            <span className="font-mono text-amber-400 font-bold">{data.speedLimit} km/h</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-400">Distance from NDLS:</span>
            <span className="font-mono text-slate-200">{data.distanceKm} km</span>
          </div>

          <div className="flex items-center justify-between pt-1 border-t border-slate-800 text-[11px]">
            <span className="text-slate-400">Dynamic State:</span>
            <span className="text-emerald-400 font-semibold">{data.status}</span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

export default function SpeedChart({ 
  data = MOCK_SPEED_HISTORY, 
  currentSpeed = 92,
  className = "" 
}) {
  const [xAxisMode, setXAxisMode] = useState('time'); // 'time' | 'distance'

  return (
    <div className={`bg-slate-900/70 backdrop-blur-md border border-slate-800/80 rounded-2xl p-4 sm:p-5 flex flex-col shadow-xl ${className}`}>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-cyan-500/10 border border-cyan-500/30 rounded-lg text-cyan-400">
              <Gauge className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-white tracking-wide">
              Train Speed Profile Over Time & Track
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time telemetry speed vs corridor maximum permissible speed (MPS)
          </p>
        </div>

        {/* X Axis Switcher */}
        <div className="flex items-center bg-slate-950/80 p-0.5 rounded-lg border border-slate-800">
          <button
            onClick={() => setXAxisMode('time')}
            className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all ${
              xAxisMode === 'time'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            By Time (HH:MM)
          </button>
          <button
            onClick={() => setXAxisMode('distance')}
            className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all ${
              xAxisMode === 'distance'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            By Distance (km)
          </button>
        </div>
      </div>

      {/* Speed Chart */}
      <div className="w-full h-[300px] sm:h-[340px] relative">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 15, right: 20, left: -10, bottom: 10 }}
          >
            <defs>
              <linearGradient id="speedGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />

            <XAxis
              dataKey={xAxisMode === 'time' ? 'time' : 'distanceKm'}
              stroke="#94a3b8"
              unit={xAxisMode === 'distance' ? 'km' : ''}
              tick={{ fill: '#cbd5e1', fontSize: 11, fontWeight: 600 }}
              tickLine={{ stroke: '#475569' }}
            />

            <YAxis
              stroke="#94a3b8"
              unit=" km/h"
              domain={[0, 150]}
              tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'monospace' }}
              tickLine={{ stroke: '#475569' }}
            />

            <Tooltip content={<CustomSpeedTooltip />} />

            <Legend
              verticalAlign="top"
              align="right"
              wrapperStyle={{ paddingBottom: '12px', fontSize: '12px' }}
              formatter={(val) => <span className="text-slate-300 font-medium">{val}</span>}
            />

            {/* Reference Line for Shatabdi MPS (130 km/h) */}
            <ReferenceLine
              y={130}
              stroke="#ef4444"
              strokeDasharray="4 4"
              label={{
                value: 'MPS: 130 km/h',
                fill: '#ef4444',
                fontSize: 10,
                position: 'insideTopRight'
              }}
            />

            {/* Reference Line for Caution Limit (60 km/h) */}
            <ReferenceLine
              y={60}
              stroke="#f59e0b"
              strokeDasharray="2 2"
              label={{
                value: 'Station Yard: 60 km/h',
                fill: '#f59e0b',
                fontSize: 10,
                position: 'insideBottomRight'
              }}
            />

            {/* Permissible speed limit line */}
            <Line
              type="stepAfter"
              dataKey="speedLimit"
              name="Speed Limit (MPS)"
              stroke="#64748b"
              strokeWidth={1.5}
              strokeDasharray="5 5"
              dot={false}
            />

            {/* Main Train Speed Profile Area */}
            <Area
              type="monotone"
              dataKey="speed"
              name="Train Speed"
              stroke="#06b6d4"
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#speedGradient)"
            />

            <Line
              type="monotone"
              dataKey="speed"
              stroke="#22d3ee"
              strokeWidth={3}
              dot={{ r: 3, fill: '#06b6d4' }}
              activeDot={{ r: 6, fill: '#67e8f9', stroke: '#ffffff', strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Telemetry Summary Footer */}
      <div className="mt-2 pt-2.5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 text-cyan-300 font-mono font-bold">
            <Zap className="w-3.5 h-3.5 text-cyan-400" /> Live: {currentSpeed} km/h
          </span>
          <span className="text-slate-600">•</span>
          <span>Max Recorded: <strong className="text-white font-mono">118 km/h</strong></span>
          <span className="text-slate-600">•</span>
          <span>Corridor Avg: <strong className="text-white font-mono">84.5 km/h</strong></span>
        </div>

        <div className="flex items-center gap-1 text-[11px] text-emerald-400">
          <Activity className="w-3 h-3" />
          <span>Smooth Traction Curve</span>
        </div>
      </div>
    </div>
  );
}
