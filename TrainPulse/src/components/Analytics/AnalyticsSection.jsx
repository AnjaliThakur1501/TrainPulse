import React, { useState } from 'react';
import ETATrendChart from './ETATrendChart';
import DelayChart from './DelayChart';
import SpeedChart from './SpeedChart';
import { 
  BarChart2, 
  Clock, 
  Gauge, 
  TrendingUp, 
  RefreshCw, 
  Sparkles, 
  AlertCircle,
  CheckCircle2,
  Play,
  Pause
} from 'lucide-react';

export default function AnalyticsSection({
  etaData = [],
  speedHistory = [],
  trainData = {},
  onSimulatePredictionUpdate,
  isAutoSimulating = false,
  onToggleAutoSimulate,
  className = ""
}) {
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'eta' | 'delay' | 'speed'

  // Calculate high-level KPIs from dynamic prediction data
  const totalStations = etaData.length;
  const avgDelay = totalStations > 0 
    ? (etaData.reduce((acc, curr) => acc + (curr.delay || 0), 0) / totalStations).toFixed(1)
    : 0;

  const maxDelayStation = etaData.length > 0 
    ? etaData.reduce((prev, current) => (prev.delay > current.delay) ? prev : current, etaData[0])
    : null;

  const onTimeCount = etaData.filter(d => d.delay === 0).length;
  const punctualityRate = totalStations > 0 
    ? Math.round((onTimeCount / totalStations) * 100) 
    : 100;

  return (
    <section className={`flex flex-col gap-5 ${className}`}>
      
      {/* Analytics Section Header & Quick Action Bar */}
      <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800/80 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 p-0.5 shadow-lg shadow-blue-500/20">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <BarChart2 className="w-5 h-5 text-blue-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
                Predictive Telemetry & ETA Performance Analytics
              </h2>
              <span className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-blue-500/20 text-blue-300 border border-blue-500/30 flex items-center gap-1">
                <Sparkles className="w-2.5 h-2.5 text-blue-400" /> AI METRICS
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Live scheduled vs dynamic predicted ETA comparison, route delay propagation, and velocity dynamics
            </p>
          </div>
        </div>

        {/* Action Controls & Tab Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Tab Filter */}
          <div className="flex items-center bg-slate-950/80 p-1 rounded-xl border border-slate-800 text-xs">
            {[
              { key: 'all', label: 'All Charts' },
              { key: 'eta', label: 'ETA Comparison' },
              { key: 'delay', label: 'Delay Analysis' },
              { key: 'speed', label: 'Speed Profile' }
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-3 py-1.5 font-semibold rounded-lg transition-all ${
                  activeTab === tab.key
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Auto Simulation Feed Toggle */}
          {onToggleAutoSimulate && (
            <button
              onClick={onToggleAutoSimulate}
              className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl shadow-md transition-all border cursor-pointer ${
                isAutoSimulating
                  ? 'bg-emerald-600/90 hover:bg-emerald-500 text-white border-emerald-400/40 shadow-emerald-600/20 animate-pulse'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
              }`}
              title={isAutoSimulating ? "Pause live auto-telemetry feed" : "Start continuous live auto-telemetry feed"}
            >
              {isAutoSimulating ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span>Auto Feed Active</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Live Auto Play</span>
                </>
              )}
            </button>
          )}

          {/* Simulate New Prediction Update Trigger */}
          {onSimulatePredictionUpdate && (
            <button
              onClick={onSimulatePredictionUpdate}
              className="flex items-center gap-1.5 px-3 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-semibold rounded-xl shadow-lg shadow-blue-600/20 transition-all border border-blue-400/30 active:scale-95 cursor-pointer"
              title="Simulate incoming real-time ETA updates from ML forecast pipeline"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Simulate Next Step</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Telemetry Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* KPI 1: Average Corridor Delay */}
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-4 flex flex-col justify-between shadow-lg hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="font-semibold uppercase tracking-wider text-[10px]">Average Delay</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-amber-400 font-mono">+{avgDelay}</span>
            <span className="text-xs text-slate-400 font-medium">mins / station</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Across 5 monitored stations
          </p>
        </div>

        {/* KPI 2: Max Delay Point */}
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-4 flex flex-col justify-between shadow-lg hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="font-semibold uppercase tracking-wider text-[10px]">Max Delay Junction</span>
            <AlertCircle className="w-4 h-4 text-red-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-xl font-bold text-white truncate">
              {maxDelayStation ? maxDelayStation.stationCode : 'N/A'}
            </span>
            <span className="text-xs font-mono font-bold text-red-400">
              +{maxDelayStation ? maxDelayStation.delay : 0} mins
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1 truncate">
            {maxDelayStation ? maxDelayStation.station : 'Corridor'}
          </p>
        </div>

        {/* KPI 3: Live Cruising Speed */}
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-4 flex flex-col justify-between shadow-lg hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="font-semibold uppercase tracking-wider text-[10px]">Live Train Speed</span>
            <Gauge className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-2xl font-black text-cyan-400 font-mono">{trainData.currentSpeed || 92}</span>
            <span className="text-xs text-slate-400 font-medium">km/h</span>
          </div>
          <p className="text-[11px] text-emerald-400 mt-1 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> Within 130 km/h MPS limit
          </p>
        </div>

        {/* KPI 4: Corridor Punctuality Rate */}
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-4 flex flex-col justify-between shadow-lg hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="font-semibold uppercase tracking-wider text-[10px]">Punctuality Factor</span>
            <TrendingUp className="w-4 h-4 text-blue-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-white font-mono">{punctualityRate}%</span>
            <span className="text-xs text-blue-300 font-medium">On-Time Stops</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Origin departed strictly on-time
          </p>
        </div>
      </div>

      {/* Visual Analytics Chart Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        
        {/* Chart 1: Scheduled vs Predicted ETA */}
        {(activeTab === 'all' || activeTab === 'eta') && (
          <div className={activeTab === 'eta' ? 'lg:col-span-2' : ''}>
            <ETATrendChart data={etaData} />
          </div>
        )}

        {/* Chart 2: Delay Progression & Station-Wise Analysis */}
        {(activeTab === 'all' || activeTab === 'delay') && (
          <div className={activeTab === 'delay' ? 'lg:col-span-2' : ''}>
            <DelayChart data={etaData} />
          </div>
        )}

        {/* Chart 3: Speed Profile Over Time & Track */}
        {(activeTab === 'all' || activeTab === 'speed') && (
          <div className={activeTab === 'speed' ? 'lg:col-span-2' : 'lg:col-span-2'}>
            <SpeedChart
              data={speedHistory}
              currentSpeed={trainData.currentSpeed || 92}
            />
          </div>
        )}

      </div>
    </section>
  );
}
