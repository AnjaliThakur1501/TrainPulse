import React from 'react';
import { Loader2 } from 'lucide-react';

export default function LoadingState({ message = "Calculating dynamic AI telemetry...", className = "" }) {
  return (
    <div className={`flex flex-col items-center justify-center p-8 text-center bg-slate-900/50 rounded-xl border border-slate-800/80 ${className}`}>
      <Loader2 className="w-8 h-8 text-blue-400 animate-spin mb-3" />
      <p className="text-sm font-semibold text-slate-300">{message}</p>
      <span className="text-xs text-slate-500 font-mono mt-1">Real-time corridor synchronization active</span>
    </div>
  );
}
