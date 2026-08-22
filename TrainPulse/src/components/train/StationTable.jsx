import React from 'react';
import { MapPin, CheckCircle2, ArrowRight, Train } from 'lucide-react';

export default function StationTable({
  stations        = [],
  trainData       = {},
  selectedStation = null,
  onStationClick,
  className       = ''
}) {
  if (!stations || stations.length === 0) return null;

  return (
    <div className={`rounded-2xl p-4 sm:p-5 shadow-xl flex flex-col ${className}`}
      style={{ background: 'rgba(28,16,10,0.9)', border: '1px solid rgba(200,160,96,0.15)', backdropFilter: 'blur(12px)' }}>

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-3.5"
        style={{ borderBottom: '1px solid rgba(200,160,96,0.1)' }}>
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg"
            style={{ background: 'rgba(200,160,96,0.1)', border: '1px solid rgba(200,160,96,0.3)' }}>
            <MapPin className="w-4 h-4" style={{ color: '#c8a060' }} />
          </div>
          <div>
            <h3 className="text-sm font-bold tracking-wide"
              style={{ color: '#f5e6d3', fontFamily: 'Playfair Display, serif' }}>
              Station-Wise Dynamic ETA Timetable
            </h3>
            <p className="text-xs" style={{ color: '#b8956a' }}>
              Live scheduled vs. ML forecasted arrival, departure &amp; variance
            </p>
          </div>
        </div>
        <span className="text-[10px] font-mono px-2 py-0.5 rounded"
          style={{ background: 'rgba(200,160,96,0.1)', color: '#b8956a', border: '1px solid rgba(200,160,96,0.15)' }}>
          {stations.length} Station Corridor
        </span>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="text-[10px] font-semibold uppercase tracking-wider"
              style={{ color: '#b8956a', borderBottom: '1px solid rgba(200,160,96,0.12)' }}>
              <th className="py-2.5 px-3">Station</th>
              <th className="py-2.5 px-2 text-center">PF</th>
              <th className="py-2.5 px-2">Dist.</th>
              <th className="py-2.5 px-3">Scheduled</th>
              <th className="py-2.5 px-3" style={{ color: '#c8a060' }}>Predicted ETA</th>
              <th className="py-2.5 px-3">Delay</th>
              <th className="py-2.5 px-3 text-right">Status</th>
            </tr>
          </thead>
          <tbody style={{ fontFamily: 'JetBrains Mono, monospace' }}>
            {stations.map(stn => {
              const isPassed   = stn.status === 'departed';
              const isNext     = stn.code === trainData.nextStationCode;
              const isSelected = selectedStation?.id === stn.id;
              const isTerminus = stn.type === 'destination';
              const isOrigin   = stn.type === 'origin';

              const schedDisplay = stn.scheduledArrival === 'Source'
                ? `Dep ${stn.scheduledDeparture}`
                : stn.scheduledArrival;
              const predDisplay  = stn.predictedArrival === 'Source'
                ? `Dep ${stn.predictedDeparture}`
                : stn.predictedArrival;

              const rowStyle = isSelected
                ? { background: 'rgba(200,160,96,0.1)', borderLeft: '2px solid #c8a060' }
                : isNext
                ? { background: 'rgba(200,160,96,0.06)', borderLeft: '2px solid rgba(200,160,96,0.4)' }
                : isPassed
                ? { opacity: 0.65 }
                : {};

              return (
                <tr key={stn.id}
                  onClick={() => onStationClick && onStationClick(stn)}
                  className="cursor-pointer transition-all"
                  style={{
                    ...rowStyle,
                    borderBottom: '1px solid rgba(200,160,96,0.06)',
                    color: isPassed ? '#7a5c3a' : isNext ? '#f5e6d3' : '#d4b07a'
                  }}
                  onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = 'rgba(200,160,96,0.05)'; }}
                  onMouseLeave={e => { if (!isSelected && !isNext) e.currentTarget.style.background = 'transparent'; }}>

                  {/* Station name + code */}
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full shrink-0"
                        style={{
                          background: isOrigin ? '#6ee7b7' : isTerminus ? '#f472b6' : isPassed ? '#5c3a1e' : isNext ? '#c8a060' : '#8b5e3c'
                        }} />
                      <div>
                        <span className="font-bold block text-xs" style={{ fontFamily: 'Inter, sans-serif', color: isPassed ? '#8b5e3c' : '#f5e6d3' }}>
                          {stn.name}
                        </span>
                        <span className="text-[10px]" style={{ color: '#5c3a1e' }}>
                          {stn.code} · {stn.zone}
                        </span>
                      </div>
                    </div>
                  </td>

                  {/* Platform */}
                  <td className="py-3 px-2 text-center font-bold" style={{ color: '#c8a060' }}>
                    {stn.platform}
                  </td>

                  {/* Distance */}
                  <td className="py-3 px-2" style={{ color: '#7a5c3a' }}>
                    {stn.distanceKm} km
                  </td>

                  {/* Scheduled */}
                  <td className="py-3 px-3" style={{ color: '#b8956a' }}>
                    {schedDisplay}
                  </td>

                  {/* Predicted ETA */}
                  <td className="py-3 px-3 font-bold" style={{ color: '#e8b84b' }}>
                    {predDisplay}
                  </td>

                  {/* Delay */}
                  <td className="py-3 px-3">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold"
                      style={stn.delay === 0
                        ? { background: 'rgba(52,211,153,0.12)', color: '#6ee7b7', border: '1px solid rgba(52,211,153,0.25)' }
                        : stn.delay <= 10
                        ? { background: 'rgba(232,184,75,0.12)', color: '#e8b84b', border: '1px solid rgba(232,184,75,0.25)' }
                        : { background: 'rgba(239,68,68,0.12)', color: '#fca5a5', border: '1px solid rgba(239,68,68,0.25)' }}>
                      {stn.delay === 0 ? 'On Time' : `+${stn.delay} min`}
                    </span>
                  </td>

                  {/* Status */}
                  <td className="py-3 px-3 text-right" style={{ fontFamily: 'Inter, sans-serif' }}>
                    {isPassed ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold" style={{ color: '#6ee7b7' }}>
                        <CheckCircle2 className="w-3 h-3" /> Departed
                      </span>
                    ) : isNext ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-full"
                        style={{ background: 'rgba(200,160,96,0.15)', color: '#c8a060', border: '1px solid rgba(200,160,96,0.4)', animation: 'pulse 2s ease-in-out infinite' }}>
                        <ArrowRight className="w-3 h-3" /> Approaching
                      </span>
                    ) : isTerminus ? (
                      <span className="text-[10px] font-semibold" style={{ color: '#f9a8d4' }}>
                        Terminus
                      </span>
                    ) : (
                      <span className="text-[10px]" style={{ color: '#5c3a1e' }}>Upcoming</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
