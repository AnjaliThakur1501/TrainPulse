import React from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import { Clock, TrendingUp } from 'lucide-react';

/**
 * Custom Tooltip for Scheduled vs Predicted ETA
 */
const CustomETATooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-slate-900/95 backdrop-blur-md border border-slate-700/80 p-3.5 rounded-xl shadow-2xl text-xs space-y-2 min-w-[240px]">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <span className="font-bold text-white text-sm">{data.station}</span>
          <span className="text-[10px] font-mono bg-blue-950/80 text-blue-300 border border-blue-800/50 px-1.5 py-0.5 rounded">
            {data.stationCode} • {data.distanceKm} km
          </span>
        </div>

        <div className="space-y-1.5 pt-0.5">
          <div className="flex items-center justify-between">
            <span className="text-slate-400 flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-400 inline-block"></span>
              Scheduled Time:
            </span>
            <span className="font-mono font-bold text-slate-200">{data.scheduledTime}</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-cyan-400 flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block"></span>
              Predicted ETA:
            </span>
            <span className="font-mono font-bold text-amber-300">{data.predictedTime}</span>
          </div>

          <div className="flex items-center justify-between pt-1.5 border-t border-slate-800/80">
            <span className="text-slate-400">Delay Variance:</span>
            <span className={`font-mono font-extrabold px-1.5 py-0.5 rounded ${
              data.delay === 0 
                ? 'bg-emerald-500/20 text-emerald-400' 
                : 'bg-amber-500/20 text-amber-400'
            }`}>
              +{data.delay} mins ({data.delayFormatted})
            </span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

export default function ETATrendChart({ data = [], className = "" }) {
  // Convert minutes into human-readable label
  const formatMinutesToHour = (val) => {
    const totalMinutes = 460 + Number(val); // 07:40 AM base
    const hours = Math.floor(totalMinutes / 60) % 24;
    const mins = Math.floor(totalMinutes % 60);
    const period = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    return `${displayHours}:${mins.toString().padStart(2, '0')} ${period}`;
  };

  return (
    <div className={`bg-slate-900/70 backdrop-blur-md border border-slate-800/80 rounded-2xl p-4 sm:p-5 flex flex-col shadow-xl ${className}`}>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-blue-500/10 border border-blue-500/30 rounded-lg text-blue-400">
              <TrendingUp className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-white tracking-wide">
              Scheduled ETA vs. Predicted ETA
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Station-by-station corridor arrival time comparison & dynamic variance
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="px-2 py-1 rounded bg-slate-800/80 text-slate-300 border border-slate-700/60">
            Base: 07:40 AM (NDLS)
          </span>
        </div>
      </div>

      {/* Chart Container */}
      <div className="w-full h-[300px] sm:h-[340px] relative">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={data}
            margin={{ top: 15, right: 25, left: -5, bottom: 10 }}
          >
            <defs>
              <linearGradient id="predAreaGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="schedAreaGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.0} />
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
              tickFormatter={formatMinutesToHour}
              domain={['dataMin - 10', 'dataMax + 20']}
              tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'monospace' }}
              tickLine={{ stroke: '#475569' }}
            />

            <Tooltip content={<CustomETATooltip />} />

            <Legend
              verticalAlign="top"
              align="right"
              wrapperStyle={{ paddingBottom: '12px', fontSize: '12px' }}
              formatter={(value) => (
                <span className="text-slate-300 font-medium">{value}</span>
              )}
            />

            {/* Scheduled Timeline */}
            <Area
              type="monotone"
              dataKey="scheduledMinutes"
              name="Scheduled Timeline"
              stroke="#38bdf8"
              strokeWidth={2}
              strokeDasharray="4 4"
              fillOpacity={1}
              fill="url(#schedAreaGradient)"
            />

            {/* Predicted ETA Timeline */}
            <Area
              type="monotone"
              dataKey="predictedMinutes"
              name="Predicted ETA"
              stroke="#f59e0b"
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#predAreaGradient)"
            />

            <Line
              type="monotone"
              dataKey="predictedMinutes"
              name="Predicted Arrival"
              stroke="#f59e0b"
              strokeWidth={3}
              dot={{ r: 5, fill: '#f59e0b', strokeWidth: 2, stroke: '#0f172a' }}
              activeDot={{ r: 7, fill: '#fbbf24', stroke: '#ffffff', strokeWidth: 2 }}
            />

            <Line
              type="monotone"
              dataKey="scheduledMinutes"
              name="Scheduled Arrival"
              stroke="#94a3b8"
              strokeWidth={2}
              dot={{ r: 4, fill: '#94a3b8', strokeWidth: 1, stroke: '#0f172a' }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Footer Info / Key Takeaway */}
      <div className="mt-2 pt-2.5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
        <div className="flex items-center gap-1.5 text-slate-300">
          <Clock className="w-3.5 h-3.5 text-blue-400" />
          <span>Origin Departure: <strong className="text-white font-mono">07:40 AM</strong></span>
        </div>
        <div className="flex items-center gap-1.5">
          <span>Predicted Terminus Arrival:</span>
          <span className="text-amber-300 font-mono font-bold">11:20 AM (+15m)</span>
        </div>
      </div>
    </div>
  );
}
