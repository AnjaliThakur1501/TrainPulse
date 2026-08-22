import React from 'react';
import {
  Sparkles,
  Clock,
  TrendingUp,
  TrendingDown,
  Minus,
  ShieldCheck,
  Zap,
  Info
} from 'lucide-react';

export default function PredictionCard({ prediction, trainData, className = '' }) {
  if (!prediction) return null;

  const {
    eta             = '11:20 AM',
    expectedDelay   = 14,
    confidence      = 0.91,
    delayTrend      = 'improving',
    reason          = 'Train speed is currently above historical average, recovering sectional delay.'
  } = prediction;

  const confidencePct = Math.round(confidence * 100);

  const getTrendBadge = () => {
    if (delayTrend === 'improving') return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold"
        style={{ background: 'rgba(52,211,153,0.12)', color: '#6ee7b7', border: '1px solid rgba(52,211,153,0.3)' }}>
        <TrendingDown className="w-3.5 h-3.5" /> Recovering (Improving)
      </span>
    );
    if (delayTrend === 'worsening') return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold"
        style={{ background: 'rgba(239,68,68,0.12)', color: '#fca5a5', border: '1px solid rgba(239,68,68,0.3)' }}>
        <TrendingUp className="w-3.5 h-3.5" /> Delay Expanding
      </span>
    );
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold"
        style={{ background: 'rgba(200,160,96,0.12)', color: '#c8a060', border: '1px solid rgba(200,160,96,0.3)' }}>
        <Minus className="w-3.5 h-3.5" /> Stable Trajectory
      </span>
    );
  };

  return (
    <div className={`relative overflow-hidden flex flex-col justify-between rounded-2xl p-5 sm:p-6 shadow-2xl ${className}`}
      style={{
        background: 'linear-gradient(135deg, rgba(28,16,10,0.97) 0%, rgba(44,26,14,0.92) 60%, rgba(92,58,30,0.3) 100%)',
        border: '1px solid rgba(200,160,96,0.2)',
        backdropFilter: 'blur(12px)'
      }}>
      
      {/* Ambient glow */}
      <div className="absolute top-0 right-0 w-64 h-64 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"
        style={{ background: 'radial-gradient(circle, rgba(200,160,96,0.08) 0%, transparent 70%)' }} />

      <div>
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-4"
          style={{ borderBottom: '1px solid rgba(200,160,96,0.12)' }}>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ background: 'rgba(200,160,96,0.12)', border: '1px solid rgba(200,160,96,0.3)' }}>
              <Sparkles className="w-4 h-4" style={{ color: '#c8a060' }} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-extrabold tracking-wide uppercase" style={{ color: '#f5e6d3', fontFamily: 'Playfair Display, serif' }}>
                  AI Dynamic ETA Forecast
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold animate-pulse font-mono"
                  style={{ background: 'rgba(200,160,96,0.15)', color: '#c8a060', border: '1px solid rgba(200,160,96,0.35)' }}>
                  ACTIVE ML
                </span>
              </div>
              <p className="text-xs font-mono" style={{ color: '#b8956a' }}>
                Terminus: {trainData?.destinationStation || 'Chandigarh Jn (CDG)'}
              </p>
            </div>
          </div>
          <div>{getTrendBadge()}</div>
        </div>

        {/* 3 metric boxes */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
          
          {/* Arrival time */}
          <div className="rounded-xl p-3.5 transition-colors"
            style={{ background: 'rgba(14,8,6,0.8)', border: '1px solid rgba(200,160,96,0.12)' }}>
            <span className="text-[11px] font-semibold uppercase tracking-wider flex items-center gap-1.5" style={{ color: '#b8956a' }}>
              <Clock className="w-3.5 h-3.5" style={{ color: '#c8a060' }} /> When will it arrive?
            </span>
            <div className="mt-2">
              <div className="text-2xl sm:text-3xl font-black font-mono tracking-tight" style={{ color: '#e8b84b' }}>{eta}</div>
              <span className="text-[11px]" style={{ color: '#b8956a' }}>
                Scheduled: <span className="font-mono" style={{ color: '#f5e6d3' }}>11:05 AM</span>
              </span>
            </div>
          </div>

          {/* Expected delay */}
          <div className="rounded-xl p-3.5 transition-colors"
            style={{ background: 'rgba(14,8,6,0.8)', border: '1px solid rgba(200,160,96,0.12)' }}>
            <span className="text-[11px] font-semibold uppercase tracking-wider flex items-center gap-1.5" style={{ color: '#b8956a' }}>
              <Zap className="w-3.5 h-3.5" style={{ color: '#e8b84b' }} /> Expected Delay
            </span>
            <div className="mt-2">
              <div className="text-2xl sm:text-3xl font-black font-mono tracking-tight" style={{ color: '#e8b84b' }}>
                {expectedDelay === 0 ? 'On Time' : `+${expectedDelay} min`}
              </div>
              <span className="text-[11px]" style={{ color: '#b8956a' }}>
                {delayTrend === 'improving' ? '📉 Recovering on straight' : '📈 Expanded at junction'}
              </span>
            </div>
          </div>

          {/* Confidence */}
          <div className="rounded-xl p-3.5 transition-colors"
            style={{ background: 'rgba(14,8,6,0.8)', border: '1px solid rgba(200,160,96,0.12)' }}>
            <span className="text-[11px] font-semibold uppercase tracking-wider flex items-center gap-1.5" style={{ color: '#b8956a' }}>
              <ShieldCheck className="w-3.5 h-3.5" style={{ color: '#6ee7b7' }} /> Confidence Score
            </span>
            <div className="mt-2">
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl sm:text-3xl font-black font-mono tracking-tight" style={{ color: '#6ee7b7' }}>
                  {confidencePct}%
                </span>
                <span className="text-xs font-bold uppercase" style={{ color: '#34d399' }}>High</span>
              </div>
              <div className="w-full h-1.5 rounded-full mt-1.5 overflow-hidden" style={{ background: '#2c1a0e' }}>
                <div className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${confidencePct}%`, background: 'linear-gradient(90deg, #c8a060, #34d399)' }} />
              </div>
            </div>
          </div>
        </div>

        {/* Reason box */}
        <div className="rounded-xl p-3.5 flex items-start gap-3"
          style={{ background: 'rgba(14,8,6,0.8)', border: '1px solid rgba(200,160,96,0.1)' }}>
          <div className="p-1.5 rounded-lg shrink-0 mt-0.5" style={{ background: 'rgba(200,160,96,0.1)', border: '1px solid rgba(200,160,96,0.2)' }}>
            <Info className="w-4 h-4" style={{ color: '#c8a060' }} />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider block" style={{ color: '#c8a060' }}>
              Why did the prediction change?
            </span>
            <p className="text-xs mt-0.5 leading-relaxed" style={{ color: '#d4b07a' }}>"{reason}"</p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-3 pt-2.5 flex items-center justify-between text-[11px] font-mono" style={{ borderTop: '1px solid rgba(200,160,96,0.1)', color: '#5c3a1e' }}>
        <span>Model: GradientBoosted-RT-v2.4</span>
        <span>Telemetry Refresh: 1s live</span>
      </div>
    </div>
  );
}
