import React from 'react';
import { ArrowUpRight, ArrowDownRight, Activity } from 'lucide-react';

export default function PredictionFactors({ factors = [], className = '' }) {
  if (!factors || factors.length === 0) return null;

  return (
    <div className={`rounded-2xl p-4 sm:p-5 shadow-xl flex flex-col ${className}`}
      style={{ background: 'rgba(28,16,10,0.9)', border: '1px solid rgba(200,160,96,0.15)', backdropFilter: 'blur(12px)' }}>

      {/* Header */}
      <div className="flex items-center justify-between pb-3 mb-3.5"
        style={{ borderBottom: '1px solid rgba(200,160,96,0.1)' }}>
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg"
            style={{ background: 'rgba(200,160,96,0.1)', border: '1px solid rgba(200,160,96,0.3)' }}>
            <Activity className="w-4 h-4" style={{ color: '#c8a060' }} />
          </div>
          <div>
            <h3 className="text-sm font-bold tracking-wide"
              style={{ color: '#f5e6d3', fontFamily: 'Playfair Display, serif' }}>
              Prediction Factors
            </h3>
            <p className="text-xs" style={{ color: '#b8956a' }}>
              Operational inputs influencing dynamic arrival forecast
            </p>
          </div>
        </div>
        <span className="text-[10px] font-mono px-2 py-0.5 rounded"
          style={{ background: 'rgba(200,160,96,0.1)', color: '#b8956a', border: '1px solid rgba(200,160,96,0.15)' }}>
          {factors.length} Active Inputs
        </span>
      </div>

      {/* Factors grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 flex-1">
        {factors.map((factor, idx) => {
          const isPositive = factor.impact === 'positive';
          return (
            <div key={idx}
              className="p-3 rounded-xl flex items-center justify-between gap-3 transition-colors"
              style={isPositive
                ? { background: 'rgba(52,211,153,0.06)', border: '1px solid rgba(52,211,153,0.2)' }
                : { background: 'rgba(232,184,75,0.06)', border: '1px solid rgba(232,184,75,0.2)' }}>
              <div className="min-w-0">
                <span className="text-xs font-bold truncate block" style={{ color: '#f5e6d3' }}>
                  {factor.name}
                </span>
                <span className="text-[11px] truncate block mt-0.5" style={{ color: '#b8956a' }}>
                  {factor.description}
                </span>
              </div>
              <div className="text-right shrink-0">
                <span className="inline-flex items-center gap-1 text-xs font-mono font-bold px-2 py-0.5 rounded-md"
                  style={isPositive
                    ? { background: 'rgba(52,211,153,0.15)', color: '#6ee7b7', border: '1px solid rgba(52,211,153,0.35)' }
                    : { background: 'rgba(232,184,75,0.15)', color: '#e8b84b', border: '1px solid rgba(232,184,75,0.35)' }}>
                  {isPositive
                    ? <ArrowUpRight className="w-3.5 h-3.5" style={{ color: '#6ee7b7' }} />
                    : <ArrowDownRight className="w-3.5 h-3.5" style={{ color: '#e8b84b' }} />}
                  {factor.value}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div className="mt-3 pt-2.5 flex items-center justify-between text-[10px] font-mono"
        style={{ borderTop: '1px solid rgba(200,160,96,0.1)', color: '#5c3a1e' }}>
        <span>Factor weights recalculated per telemetry update</span>
        <span>Confidence Index: High</span>
      </div>
    </div>
  );
}
