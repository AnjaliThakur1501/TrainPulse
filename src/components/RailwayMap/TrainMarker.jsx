import React from 'react';
import { Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { Gauge, Clock, ArrowRight, Activity, Radio } from 'lucide-react';

/**
 * Helper to build custom HTML SVG DivIcon for the live train
 */
function createTrainIcon(train) {
  const iconHtml = `
    <div class="relative flex items-center justify-center cursor-pointer">
      <!-- Outer Pulsing Glow -->
      <div class="absolute -inset-4 rounded-full bg-blue-500/25 pulse-ring-animation"></div>
      
      <!-- Middle Glow Ring -->
      <div class="absolute -inset-1.5 rounded-full bg-cyan-400/40 animate-pulse"></div>

      <!-- Train Core Badge -->
      <div class="relative w-11 h-11 rounded-2xl bg-gradient-to-tr from-blue-700 via-blue-600 to-cyan-400 p-0.5 shadow-2xl flex items-center justify-center border-2 border-white/80 train-glow-animation">
        <div class="w-full h-full rounded-[14px] bg-slate-950 flex flex-col items-center justify-center">
          <svg class="w-5 h-5 text-cyan-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect width="16" height="16" x="4" y="3" rx="2"/>
            <path d="M4 11h16"/>
            <path d="M12 3v8"/>
            <path d="m8 19-2 3"/>
            <path d="m18 22-2-3"/>
            <circle cx="8" cy="15" r="1"/>
            <circle cx="16" cy="15" r="1"/>
          </svg>
        </div>
      </div>

      <!-- Live Floating Badge -->
      <div class="absolute -top-3.5 right-1/2 translate-x-1/2 whitespace-nowrap px-2 py-0.5 rounded-full bg-red-600 text-white font-extrabold text-[10px] tracking-wider shadow-lg flex items-center gap-1 border border-red-400/50">
        <span class="w-1.5 h-1.5 rounded-full bg-white animate-ping"></span>
        <span>LIVE</span>
      </div>

      <!-- Speed Floating Tag -->
      <div class="absolute -bottom-4 whitespace-nowrap px-2 py-0.5 rounded-md bg-blue-950/90 text-cyan-300 border border-blue-500/50 text-[10px] font-mono font-bold shadow-md">
        ${train.currentSpeed} ${train.speedUnit}
      </div>
    </div>
  `;

  return L.divIcon({
    className: 'custom-train-icon',
    html: iconHtml,
    iconSize: [44, 44],
    iconAnchor: [22, 22],
    popupAnchor: [0, -26]
  });
}

export default function TrainMarker({ train, onSelect }) {
  const icon = createTrainIcon(train);

  return (
    <Marker
      position={train.currentCoordinates}
      icon={icon}
      zIndexOffset={1000}
      eventHandlers={{
        click: () => {
          if (onSelect) onSelect(train);
        }
      }}
    >
      <Popup className="custom-leaflet-popup" minWidth={300} maxWidth={340}>
        <div className="p-4 space-y-3.5 bg-slate-900/95 text-slate-100 rounded-xl">
          {/* Header */}
          <div className="border-b border-slate-800 pb-3 pr-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-cyan-400 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-800/60">
                <Radio className="w-3 h-3 text-cyan-400 animate-pulse" />
                <span>TRAIN #{train.trainNumber}</span>
              </div>
              <span className="text-[11px] font-medium text-slate-400">
                {train.status}
              </span>
            </div>
            
            <h3 className="text-base font-extrabold text-white mt-1 tracking-tight">
              {train.trainName}
            </h3>
            <p className="text-xs text-slate-400 font-mono">
              {train.originCode} <span className="text-slate-500">➔</span> {train.destinationCode} • {train.trainType}
            </p>
          </div>

          {/* Key Metrics: Speed & Delay */}
          <div className="grid grid-cols-2 gap-2.5">
            {/* Current Speed */}
            <div className="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Gauge className="w-3.5 h-3.5 text-cyan-400" />
                <span>Current Speed</span>
              </div>
              <div className="mt-1 flex items-baseline gap-1">
                <span className="text-xl font-extrabold text-white font-mono">{train.currentSpeed}</span>
                <span className="text-xs text-slate-400 font-medium">{train.speedUnit}</span>
              </div>
            </div>

            {/* Current Delay */}
            <div className="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Clock className="w-3.5 h-3.5 text-amber-400" />
                <span>Current Delay</span>
              </div>
              <div className="mt-1 flex items-baseline gap-1">
                <span className="text-xl font-extrabold text-amber-400 font-mono">{train.currentDelayFormatted}</span>
              </div>
            </div>
          </div>

          {/* Current & Next Station Section */}
          <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800/90 space-y-2.5">
            {/* Current / Last Station */}
            <div className="flex items-start gap-2 text-xs">
              <div className="mt-0.5 w-2 h-2 rounded-full bg-slate-500 shrink-0"></div>
              <div className="flex-1 min-w-0">
                <span className="text-[11px] text-slate-400 block font-medium">Current Location / Station</span>
                <span className="text-slate-200 font-semibold truncate block">{train.currentStation}</span>
              </div>
            </div>

            {/* Transition Indicator */}
            <div className="flex items-center gap-2 px-1">
              <div className="h-4 w-0.5 bg-gradient-to-b from-slate-600 to-blue-500 ml-0.5"></div>
              <div className="text-[10px] text-blue-400 font-medium flex items-center gap-1">
                <ArrowRight className="w-3 h-3" /> Heading to next stop
              </div>
            </div>

            {/* Next Station */}
            <div className="flex items-start gap-2 text-xs">
              <div className="mt-0.5 w-2 h-2 rounded-full bg-blue-400 shrink-0 animate-ping"></div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-blue-300 block font-semibold">Next Station</span>
                  <span className="text-[11px] text-amber-300 font-mono font-bold">ETA {train.nextStationETA}</span>
                </div>
                <span className="text-white font-bold truncate block">{train.nextStation}</span>
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] text-slate-400 font-mono">
              <span>Journey: {train.completedDistanceKm} / {train.totalDistanceKm} km</span>
              <span className="text-cyan-400 font-bold">{train.progressPercentage}%</span>
            </div>
            <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full transition-all duration-500"
                style={{ width: `${train.progressPercentage}%` }}
              ></div>
            </div>
          </div>

          {/* Telemetry info */}
          <div className="text-[10px] text-slate-500 flex items-center justify-between pt-1 border-t border-slate-800">
            <span>Loco: {train.locomotive}</span>
            <span className="text-emerald-400 flex items-center gap-1">
              <Activity className="w-2.5 h-2.5" /> Signal: {train.signalStatus}
            </span>
          </div>
        </div>
      </Popup>
    </Marker>
  );
}
