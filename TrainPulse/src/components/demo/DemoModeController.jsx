import React from 'react';
import { Play, Pause, RotateCcw, Sparkles } from 'lucide-react';

const DEMO_STEPS = [
  {
    step: 1,
    title: "1. Baseline Corridor Telemetry",
    desc: "Load Train #12011 Shatabdi Express along New Delhi ➔ Chandigarh mainline.",
    actionName: "Corridor Initialized",
    duration: 6
  },
  {
    step: 2,
    title: "2. Live Traction & Dynamic AI Prediction",
    desc: "Train reaches 92 km/h near Kurukshetra. AI predicts 11:20 AM ETA (+14m delay, 91% confidence).",
    actionName: "AI Forecast Generated",
    duration: 8
  },
  {
    step: 3,
    title: "3. Junction Deceleration & Delay Expansion",
    desc: "Approaching Ambala Junction caution yard. Speed reduces to 68 km/h, delay expands to +18m.",
    actionName: "Caution Detected",
    duration: 8
  },
  {
    step: 4,
    title: "4. What-If Scenario Exploration",
    desc: "Operator opens What-If Simulator: increases target speed to 105 km/h to recover schedule.",
    actionName: "Simulating What-If",
    duration: 9
  },
  {
    step: 5,
    title: "5. Scenario Dispatch & Real-Time Recovery",
    desc: "Applies 105 km/h dispatch scenario. Real-time ETA recovers by 7 mins (ETA 11:13 AM).",
    actionName: "Scenario Applied",
    duration: 8
  },
  {
    step: 6,
    title: "6. Terminus Berthing Complete",
    desc: "Decision verified across Live Map, Speed Profiles, and Cumulative Delay Analytics.",
    actionName: "Demo Complete",
    duration: 6
  }
];

export default function DemoModeController({
  isDemoActive = false,
  onStartDemo,
  onPauseDemo,
  onRestartDemo,
  currentDemoStep = 1,
  className = ""
}) {
  const currentStepData = DEMO_STEPS[currentDemoStep - 1] || DEMO_STEPS[0];
  const progressPct = Math.round((currentDemoStep / DEMO_STEPS.length) * 100);

  return (
    <div className={`bg-gradient-to-r from-blue-950/80 via-slate-900/90 to-purple-950/80 backdrop-blur-md border border-blue-500/40 rounded-2xl p-4 sm:p-5 shadow-2xl ${className}`}>
      
      <div className="flex flex-wrap items-center justify-between gap-4">
        
        {/* Left: Demo Info */}
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 p-0.5 shadow-lg shadow-cyan-500/20 shrink-0">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-cyan-300 animate-pulse" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm sm:text-base font-extrabold text-white tracking-tight">
                Hackathon Live Demo Engine
              </h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-500/20 text-cyan-300 border border-blue-500/40">
                2-MIN GUIDED WALKTHROUGH
              </span>
            </div>
            <p className="text-xs text-slate-300 font-medium mt-0.5">
              Automated end-to-end demonstration of Live Tracking ➔ AI Prediction ➔ What-If Simulation ➔ Live Recovery
            </p>
          </div>
        </div>

        {/* Right: Controls */}
        <div className="flex items-center gap-2">
          {!isDemoActive ? (
            <button
              onClick={onStartDemo}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs sm:text-sm font-bold rounded-xl shadow-lg shadow-emerald-600/30 transition-all active:scale-95 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>START DEMO</span>
            </button>
          ) : (
            <button
              onClick={onPauseDemo}
              className="flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white text-xs sm:text-sm font-bold rounded-xl shadow-lg shadow-amber-600/30 transition-all active:scale-95 cursor-pointer"
            >
              <Pause className="w-4 h-4 fill-white" />
              <span>PAUSE DEMO</span>
            </button>
          )}

          <button
            onClick={onRestartDemo}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors cursor-pointer"
            title="Restart demo from beginning"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

      </div>

      {/* Progress & Current Step Breakdown Banner */}
      {isDemoActive && (
        <div className="mt-4 pt-3.5 border-t border-slate-800/80 space-y-2.5 animate-fadeIn">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="font-bold text-cyan-300 font-mono">STEP {currentDemoStep} OF 6</span>
              <span className="text-slate-400">•</span>
              <span className="text-white font-bold">{currentStepData.title}</span>
            </div>
            <span className="text-emerald-400 font-mono font-bold">{progressPct}% Complete</span>
          </div>

          {/* Progress bar */}
          <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
            <div 
              className="h-full bg-gradient-to-r from-blue-500 via-cyan-400 to-emerald-400 rounded-full transition-all duration-700"
              style={{ width: `${progressPct}%` }}
            ></div>
          </div>

          <div className="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800 text-xs text-slate-300 flex items-center justify-between">
            <span>{currentStepData.desc}</span>
            <span className="text-cyan-300 font-mono font-semibold shrink-0 ml-3">{currentStepData.actionName}</span>
          </div>
        </div>
      )}

    </div>
  );
}
