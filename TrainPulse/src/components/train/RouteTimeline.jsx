import React from 'react';
import { CheckCircle2, Circle, Radio, MapPin } from 'lucide-react';

export default function RouteTimeline({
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
      <div className="flex items-center justify-between pb-3 mb-4"
        style={{ borderBottom: '1px solid rgba(200,160,96,0.1)' }}>
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg"
            style={{ background: 'rgba(200,160,96,0.1)', border: '1px solid rgba(200,160,96,0.3)' }}>
            <Radio className="w-4 h-4 animate-pulse" style={{ color: '#c8a060' }} />
          </div>
          <div>
            <h3 className="text-sm font-bold tracking-wide"
              style={{ color: '#f5e6d3', fontFamily: 'Playfair Display, serif' }}>
              Corridor Route Timeline
            </h3>
            <p className="text-xs" style={{ color: '#b8956a' }}>
              Real-time progression — Northern Railway mainline
            </p>
          </div>
        </div>
        <div className="text-xs font-mono" style={{ color: '#b8956a' }}>
          {trainData.completedDistanceKm || 0} / {trainData.totalDistanceKm || 266} km
        </div>
      </div>

      {/* Horizontal Timeline */}
      <div className="overflow-x-auto pb-2">
        <div className="flex items-center justify-between min-w-[620px] relative px-4 py-2">

          {/* Background track line */}
          <div className="absolute top-1/2 left-8 right-8 -translate-y-1/2 h-1 rounded-full z-0"
            style={{ background: '#2c1a0e' }} />

          {/* Progress fill */}
          <div className="absolute top-1/2 left-8 -translate-y-1/2 h-1 rounded-full z-0 transition-all duration-700"
            style={{
              width: `${Math.min(92, Math.max(5, trainData.progressPercentage || 0))}%`,
              background: 'linear-gradient(90deg, #5c3a1e, #c8a060, #e8b84b)'
            }} />

          {stations.map(stn => {
            const isPassed   = stn.status === 'departed';
            const isNext     = stn.code === trainData.nextStationCode;
            const isSelected = selectedStation?.id === stn.id;
            const isTerminus = stn.type === 'destination';

            // Node styling
            let nodeStyle = {
              background: '#1c100a',
              border: '2px solid #5c3a1e',
              color: '#b8956a'
            };
            let icon = <Circle className="w-3.5 h-3.5" style={{ color: '#5c3a1e' }} />;

            if (isPassed) {
              nodeStyle = { background: '#1a3a2a', border: '2px solid #34d399', color: '#6ee7b7', boxShadow: '0 0 8px rgba(52,211,153,0.2)' };
              icon = <CheckCircle2 className="w-4 h-4" style={{ color: '#6ee7b7' }} />;
            } else if (isNext) {
              nodeStyle = { background: '#c8a060', border: '2px solid #e8b84b', color: '#0e0806', boxShadow: '0 0 16px rgba(200,160,96,0.6)', animation: 'pulse 2s cubic-bezier(0.4,0,0.6,1) infinite' };
              icon = <Radio className="w-4 h-4" style={{ color: '#0e0806' }} />;
            } else if (isTerminus) {
              nodeStyle = { background: '#2a1020', border: '2px solid #f472b6', color: '#f9a8d4' };
              icon = <MapPin className="w-3.5 h-3.5" style={{ color: '#f9a8d4' }} />;
            }

            return (
              <div key={stn.id}
                onClick={() => onStationClick && onStationClick(stn)}
                className={`relative z-10 flex flex-col items-center cursor-pointer group transition-transform duration-200 hover:scale-105 ${isSelected ? 'scale-110' : ''}`}>

                {/* Node */}
                <div className="w-8 h-8 rounded-full flex items-center justify-center transition-all"
                  style={{
                    ...nodeStyle,
                    outline: isSelected ? '3px solid rgba(200,160,96,0.5)' : 'none',
                    outlineOffset: '2px'
                  }}>
                  {icon}
                </div>

                {/* Labels */}
                <div className="text-center mt-2.5 space-y-0.5">
                  <span className="text-xs font-bold block group-hover:transition-colors"
                    style={{ color: isNext ? '#c8a060' : isPassed ? '#6ee7b7' : '#f5e6d3' }}>
                    {stn.code}
                  </span>
                  <span className="text-[10px] font-mono block" style={{ color: '#b8956a' }}>
                    {stn.name.split(' ')[0]}
                  </span>

                  {/* ETA tag */}
                  <span className="inline-block text-[10px] font-mono px-1.5 py-0.5 rounded font-bold"
                    style={isPassed
                      ? { background: 'rgba(92,58,30,0.3)', color: '#b8956a' }
                      : stn.delay === 0
                      ? { background: 'rgba(52,211,153,0.12)', color: '#6ee7b7', border: '1px solid rgba(52,211,153,0.3)' }
                      : { background: 'rgba(232,184,75,0.12)', color: '#e8b84b', border: '1px solid rgba(232,184,75,0.3)' }}>
                    {stn.predictedArrival === 'Source' ? `Dep ${stn.scheduledDeparture}` : stn.predictedArrival}
                  </span>

                  {/* Delay pill */}
                  <span className="block text-[9px] font-bold"
                    style={{ color: stn.delay === 0 ? '#6ee7b7' : '#e8b84b' }}>
                    {isPassed ? 'Passed' : isNext ? 'Approaching' : stn.delayFormatted}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
