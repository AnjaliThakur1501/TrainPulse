import React, { useState } from 'react';
import { 
  Sliders, 
  RotateCcw, 
  CheckCircle2, 
  Sparkles, 
  Clock, 
  Gauge, 
  CloudRain, 
  AlertTriangle,
  TrendingDown,
  TrendingUp,
  X
} from 'lucide-react';
import { runWhatIfPrediction } from '../../services/predictionApi';

export default function WhatIfSimulator({
  currentTrainSpeed = 92,
  currentTrainDelay = 14,
  distanceRemaining = 128,
  trainId = "12011",
  onApplyScenario,
  onResetScenario,
  appliedScenario = null,
  className = ""
}) {
  // Scenario Inputs
  const [speed, setSpeed] = useState(currentTrainSpeed || 92);
  const [delay, setDelay] = useState(currentTrainDelay || 14);
  const [extraHalt, setExtraHalt] = useState(0);
  const [weather, setWeather] = useState("clear");
  const [trackCondition, setTrackCondition] = useState("normal");
  const [cautionOrder, setCautionOrder] = useState(false);

  // Result state
  const [isLoading, setIsLoading] = useState(false);
  const [whatIfResult, setWhatIfResult] = useState(null);
  const [notification, setNotification] = useState(null);

  const handleRunSimulation = async () => {
    setIsLoading(true);
    try {
      const result = await runWhatIfPrediction({
        trainId,
        speed: Number(speed),
        currentDelay: Number(delay),
        extraHalt: Number(extraHalt),
        weather,
        trackCondition,
        cautionOrder,
        distanceRemaining
      });
      setWhatIfResult(result);
    } catch {
      // Handled inside API
    } finally {
      setIsLoading(false);
    }
  };

  const handleApply = () => {
    if (!whatIfResult) return;
    if (onApplyScenario) {
      onApplyScenario({
        speed: Number(speed),
        delay: whatIfResult.expectedDelay,
        eta: whatIfResult.newETA,
        weather,
        trackCondition,
        cautionOrder,
        reason: whatIfResult.reason
      });
    }
    setNotification("Scenario applied successfully to live corridor dispatch.");
    setTimeout(() => setNotification(null), 4000);
  };

  const handleReset = () => {
    setSpeed(currentTrainSpeed || 92);
    setDelay(currentTrainDelay || 14);
    setExtraHalt(0);
    setWeather("clear");
    setTrackCondition("normal");
    setCautionOrder(false);
    setWhatIfResult(null);
    if (onResetScenario) {
      onResetScenario();
    }
  };

  const timeSaved = whatIfResult ? (whatIfResult.delayChange * -1) : 0;

  return (
    <div className={`bg-gradient-to-br from-slate-900/95 via-slate-900 to-indigo-950/40 backdrop-blur-md border border-indigo-500/30 rounded-2xl p-5 sm:p-6 shadow-2xl relative flex flex-col justify-between ${className}`}>
      
      <div>
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3.5 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 p-0.5 shadow-lg shadow-indigo-500/20">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Sliders className="w-5 h-5 text-indigo-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-extrabold text-white tracking-tight">
                  What-If ETA Scenario Simulator
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">
                  OPERATIONAL DISPATCH
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Simulate speed adjustments, caution orders, weather impacts, and platform halts
              </p>
            </div>
          </div>

          {appliedScenario && (
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-xs font-bold font-mono">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>CUSTOM SCENARIO ACTIVE</span>
            </div>
          )}
        </div>

        {/* Input Parameters Controls Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-5">
          
          {/* Input 1: Train Speed Slider */}
          <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                <Gauge className="w-3.5 h-3.5 text-cyan-400" /> Target Speed
              </span>
              <span className="font-mono font-extrabold text-cyan-300 text-sm">{speed} km/h</span>
            </div>
            <input
              type="range"
              min="40"
              max="130"
              step="2"
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
            />
            <div className="flex justify-between text-[10px] text-slate-500 font-mono">
              <span>40 (Yard Limit)</span>
              <span>85 (Nominal)</span>
              <span>130 (MPS)</span>
            </div>
          </div>

          {/* Input 2: Current Baseline Delay */}
          <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-amber-400" /> Current Section Delay
              </span>
              <span className="font-mono font-extrabold text-amber-400 text-sm">+{delay} mins</span>
            </div>
            <input
              type="range"
              min="0"
              max="45"
              step="1"
              value={delay}
              onChange={(e) => setDelay(Number(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
            />
            <div className="flex justify-between text-[10px] text-slate-500 font-mono">
              <span>0m (On Time)</span>
              <span>15m (Moderate)</span>
              <span>45m (High)</span>
            </div>
          </div>

          {/* Input 3: Extra Station Dwell Halt */}
          <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-purple-400" /> Extra Station Halt
              </span>
              <span className="font-mono font-extrabold text-purple-300 text-sm">+{extraHalt} mins</span>
            </div>
            <input
              type="range"
              min="0"
              max="15"
              step="1"
              value={extraHalt}
              onChange={(e) => setExtraHalt(Number(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-400"
            />
            <div className="flex justify-between text-[10px] text-slate-500 font-mono">
              <span>0m</span>
              <span>5m (Congestion)</span>
              <span>15m (Rake Check)</span>
            </div>
          </div>

          {/* Input 4: Weather Conditions */}
          <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <CloudRain className="w-3.5 h-3.5 text-blue-400" /> Weather Condition
            </label>
            <select
              value={weather}
              onChange={(e) => setWeather(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-lg p-2 font-medium focus:ring-1 focus:ring-blue-500 outline-none cursor-pointer"
            >
              <option value="clear">Clear & Normal (Optimal)</option>
              <option value="rain">Moderate Rain (Wet Rails)</option>
              <option value="fog">Dense Fog (Speed Capped)</option>
              <option value="storm">Monsoon Storm (Crosswinds)</option>
            </select>
          </div>

          {/* Input 5: Track Condition */}
          <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-yellow-400" /> Track Quality / Works
            </label>
            <select
              value={trackCondition}
              onChange={(e) => setTrackCondition(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-lg p-2 font-medium focus:ring-1 focus:ring-blue-500 outline-none cursor-pointer"
            >
              <option value="normal">Normal (Clear Track)</option>
              <option value="wet">Wet Rails (Braking Allowance)</option>
              <option value="maintenance">Maintenance Block (Single Line)</option>
              <option value="caution">Yard Caution Restrictions</option>
            </select>
          </div>

          {/* Input 6: Caution Order Toggle */}
          <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-white block">Caution Order Active</span>
              <span className="text-[11px] text-slate-400">40 km/h engineering speed limit</span>
            </div>
            <button
              type="button"
              onClick={() => setCautionOrder(!cautionOrder)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                cautionOrder ? 'bg-amber-500' : 'bg-slate-800'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  cautionOrder ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

        </div>

        {/* Action Buttons: Run & Reset */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleRunSimulation}
            disabled={isLoading}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs sm:text-sm font-bold rounded-xl shadow-lg shadow-blue-600/30 transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            {isLoading ? (
              <>
                <Sparkles className="w-4 h-4 animate-spin text-cyan-300" />
                <span>Running Inference Model...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-cyan-300" />
                <span>Run What-If Prediction</span>
              </>
            )}
          </button>

          <button
            onClick={handleReset}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-slate-800/90 hover:bg-slate-800 text-slate-300 text-xs sm:text-sm font-semibold rounded-xl border border-slate-700 transition-all active:scale-95 cursor-pointer"
            title="Reset to baseline values"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Scenario</span>
          </button>
        </div>

        {/* Success Notification */}
        {notification && (
          <div className="mt-3 p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/50 text-emerald-200 text-xs flex items-center justify-between animate-fadeIn">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>{notification}</span>
            </div>
            <button onClick={() => setNotification(null)} className="text-emerald-400 hover:text-emerald-200">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Simulation Output Card */}
        {whatIfResult && (
          <div className="mt-5 p-4 sm:p-5 rounded-xl bg-slate-950/90 border border-indigo-500/40 space-y-4 shadow-xl">
            
            {/* ETA Comparison Banner */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
              
              {/* Baseline ETA */}
              <div className="bg-slate-900/90 p-3 rounded-lg border border-slate-800">
                <span className="text-[11px] font-semibold text-slate-400 block uppercase">Current Baseline ETA</span>
                <span className="text-xl font-bold text-slate-300 font-mono mt-1 block">
                  {whatIfResult.originalETA}
                </span>
                <span className="text-[10px] text-amber-400 font-mono">+{whatIfResult.originalDelay} min delay</span>
              </div>

              {/* Arrow / Time Saved Badge */}
              <div className={`p-3 rounded-lg border flex flex-col items-center justify-center ${
                timeSaved > 0 
                  ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300' 
                  : timeSaved < 0
                  ? 'bg-red-950/40 border-red-500/40 text-red-300'
                  : 'bg-blue-950/40 border-blue-500/40 text-blue-300'
              }`}>
                <span className="text-[10px] font-bold uppercase tracking-wider">Delta Variance</span>
                <div className="text-base font-black font-mono mt-0.5 flex items-center gap-1">
                  {timeSaved > 0 ? (
                    <>
                      <TrendingDown className="w-4 h-4 text-emerald-400" />
                      <span>{timeSaved} MIN SAVED</span>
                    </>
                  ) : timeSaved < 0 ? (
                    <>
                      <TrendingUp className="w-4 h-4 text-red-400" />
                      <span>{Math.abs(timeSaved)} MIN ADDED</span>
                    </>
                  ) : (
                    <span>ON SCHEDULE</span>
                  )}
                </div>
              </div>

              {/* What-If Projected ETA */}
              <div className="bg-slate-900/90 p-3 rounded-lg border border-indigo-500/40">
                <span className="text-[11px] font-semibold text-cyan-400 block uppercase">What-If Forecast ETA</span>
                <span className="text-xl font-black text-cyan-300 font-mono mt-1 block">
                  {whatIfResult.newETA}
                </span>
                <span className="text-[10px] text-cyan-400 font-mono">+{whatIfResult.expectedDelay} min delay</span>
              </div>

            </div>

            {/* Explanation Reason */}
            <div className="bg-indigo-950/30 p-3 rounded-lg border border-indigo-500/30 text-xs text-indigo-200">
              <span className="font-bold text-white block mb-0.5">Simulation Rationale:</span>
              <p>"{whatIfResult.reason}"</p>
            </div>

            {/* Apply Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
              <div className="text-[11px] text-slate-400 font-mono">
                Simulation Model Confidence: <strong className="text-emerald-400 font-bold">{Math.round(whatIfResult.confidence * 100)}%</strong>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleApply}
                  className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg shadow-md shadow-emerald-600/20 transition-all active:scale-95 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Apply Scenario to Live Feed</span>
                </button>
              </div>
            </div>

          </div>
        )}

      </div>

    </div>
  );
}
