import React from 'react';
import { Info } from 'lucide-react';

export default function EmptyState({ 
  title = "No Data Available", 
  message = "No active records found for this corridor filter.",
  className = "" 
}) {
  return (
    <div className={`p-8 text-center bg-slate-900/40 rounded-xl border border-slate-800 flex flex-col items-center justify-center ${className}`}>
      <div className="w-10 h-10 rounded-full bg-slate-800/80 flex items-center justify-center text-slate-400 mb-2">
        <Info className="w-5 h-5" />
      </div>
      <h4 className="text-sm font-semibold text-slate-300">{title}</h4>
      <p className="text-xs text-slate-500 mt-1 max-w-sm">{message}</p>
    </div>
  );
}
