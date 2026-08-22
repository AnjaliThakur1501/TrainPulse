import React from 'react';
import { Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { Clock, MapPin, AlertTriangle, CheckCircle2, Navigation } from 'lucide-react';

/**
 * Helper to build custom HTML SVG DivIcon for stations
 */
function createStationIcon(station, isSelected) {
  const isOrigin = station.type === 'origin';
  const isDest = station.type === 'destination';
  const isPassed = station.status === 'departed';
  
  let borderColor = '#3b82f6'; // blue
  let bgColor = '#1e293b';
  let badgeColor = '#60a5fa';

  if (isOrigin) {
    borderColor = '#10b981'; // emerald
    badgeColor = '#34d399';
  } else if (isDest) {
    borderColor = '#ec4899'; // pink
    badgeColor = '#f472b6';
  } else if (isPassed) {
    borderColor = '#64748b'; // slate muted
  }

  const iconHtml = `
    <div class="relative flex items-center justify-center group cursor-pointer">
      ${isSelected ? `<div class="absolute -inset-2 bg-blue-500/30 rounded-full animate-ping"></div>` : ''}
      <div class="w-8 h-8 rounded-full flex items-center justify-center shadow-lg transition-transform duration-200 group-hover:scale-125"
           style="background: ${bgColor}; border: 2.5px solid ${borderColor}; box-shadow: 0 0 12px ${borderColor}80;">
        <div class="w-2.5 h-2.5 rounded-full" style="background: ${badgeColor};"></div>
      </div>
      <div class="absolute top-9 left-1/2 -translate-x-1/2 whitespace-nowrap px-2 py-0.5 rounded-md bg-slate-900/90 border border-slate-700/80 text-[11px] font-bold tracking-wider text-slate-200 shadow-md pointer-events-none backdrop-blur-xs">
        ${station.code}
      </div>
    </div>
  `;

  return L.divIcon({
    className: 'custom-station-icon',
    html: iconHtml,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -18]
  });
}

export default function StationMarker({ station, isSelected, onSelect }) {
  const icon = createStationIcon(station, isSelected);

  const getDelayBadge = (delay, status) => {
    if (delay === 0 || status === 'on-time') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
          <CheckCircle2 className="w-3 h-3" /> On Time
        </span>
      );
    }
    if (delay > 0 && delay <= 10) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30">
          <AlertTriangle className="w-3 h-3" /> +{delay} min Delay
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-red-500/15 text-red-400 border border-red-500/30">
        <AlertTriangle className="w-3 h-3" /> +{delay} min Delay
      </span>
    );
  };

  return (
    <Marker
      position={station.coordinates}
      icon={icon}
      eventHandlers={{
        click: () => {
          if (onSelect) onSelect(station);
        }
      }}
    >
      <Popup className="custom-leaflet-popup" minWidth={280} maxWidth={320}>
        <div className="p-4 space-y-3 bg-slate-900/95 text-slate-100 rounded-xl">
          {/* Header */}
          <div className="flex items-start justify-between border-b border-slate-800 pb-2.5 pr-4">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-400 uppercase tracking-wider">
                <MapPin className="w-3.5 h-3.5" />
                <span>Station ({station.code})</span>
              </div>
              <h3 className="text-base font-bold text-white mt-0.5">{station.name}</h3>
            </div>
            {getDelayBadge(station.delay, station.delayStatus)}
          </div>

          {/* Timetable Comparison */}
          <div className="grid grid-cols-2 gap-2 bg-slate-950/60 p-2.5 rounded-lg border border-slate-800/80">
            <div>
              <span className="text-[11px] uppercase tracking-wider font-semibold text-slate-400 block flex items-center gap-1">
                <Clock className="w-3 h-3 text-slate-400" /> Scheduled
              </span>
              <p className="text-sm font-semibold text-slate-200 mt-0.5 font-mono">
                {station.scheduledArrival === 'Source' ? 'Origin (Dep: ' + station.scheduledDeparture + ')' : station.scheduledArrival}
              </p>
            </div>
            <div>
              <span className="text-[11px] uppercase tracking-wider font-semibold text-blue-400 block flex items-center gap-1">
                <Navigation className="w-3 h-3 text-blue-400" /> Predicted ETA
              </span>
              <p className="text-sm font-bold text-amber-300 mt-0.5 font-mono">
                {station.predictedArrival === 'Source' ? 'Origin (Dep: ' + station.predictedDeparture + ')' : station.predictedArrival}
              </p>
            </div>
          </div>

          {/* Details Row */}
          <div className="grid grid-cols-3 gap-2 text-center text-xs border-t border-slate-800 pt-2 text-slate-300">
            <div className="bg-slate-800/40 p-1.5 rounded">
              <span className="text-[10px] text-slate-400 block">Platform</span>
              <span className="font-semibold text-white">PF {station.platform}</span>
            </div>
            <div className="bg-slate-800/40 p-1.5 rounded">
              <span className="text-[10px] text-slate-400 block">Distance</span>
              <span className="font-semibold text-white">{station.distanceKm} km</span>
            </div>
            <div className="bg-slate-800/40 p-1.5 rounded">
              <span className="text-[10px] text-slate-400 block">Halt</span>
              <span className="font-semibold text-white">{station.haltDuration}</span>
            </div>
          </div>

          {/* Status info */}
          <div className="text-[11px] text-slate-400 text-center flex items-center justify-center gap-1">
            <span className="inline-block w-2 h-2 rounded-full bg-slate-500"></span>
            <span>Zone: {station.zone} • Div: {station.division}</span>
          </div>
        </div>
      </Popup>
    </Marker>
  );
}
