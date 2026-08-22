import React, { useState } from 'react';
import { IndianRupee, Train, ChevronDown, Info, Zap, Tag } from 'lucide-react';
import { INDIAN_RAILWAY_FARES, STATION_PAIR_FARES, MOCK_STATIONS } from '../../data/mockRoute';

const STATION_CODES = MOCK_STATIONS.map(s => ({ code: s.code, name: s.name }));

export default function FareCard({ stationPairFares, className = '' }) {
  const [selectedOrigin, setSelectedOrigin] = useState('NDLS');
  const [selectedDest, setSelectedDest] = useState('CDG');
  const [showTatkal, setShowTatkal] = useState(false);

  const faresSource = stationPairFares || STATION_PAIR_FARES;
  const key = `${selectedOrigin}-${selectedDest}`;
  const reverseKey = `${selectedDest}-${selectedOrigin}`;
  const fareData = faresSource[key] || faresSource[reverseKey];

  const validDestinations = STATION_CODES.filter(s => {
    if (s.code === selectedOrigin) return false;
    const k1 = `${selectedOrigin}-${s.code}`;
    const k2 = `${s.code}-${selectedOrigin}`;
    return faresSource[k1] || faresSource[k2];
  });

  return (
    <div className={`flex flex-col rounded-2xl overflow-hidden border border-[rgba(200,160,96,0.2)] shadow-2xl ${className}`}
      style={{ background: 'linear-gradient(135deg, rgba(28,16,10,0.97) 0%, rgba(44,26,14,0.95) 100%)' }}>
      
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-5 pb-3 border-b border-[rgba(200,160,96,0.12)]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center"
            style={{ background: 'rgba(200,160,96,0.15)', border: '1px solid rgba(200,160,96,0.3)' }}>
            <IndianRupee className="w-4 h-4" style={{ color: '#c8a060' }} />
          </div>
          <div>
            <h3 className="text-sm font-bold tracking-wide" style={{ color: '#f5e6d3', fontFamily: 'Playfair Display, serif' }}>
              Fare Calculator
            </h3>
            <p className="text-[10px]" style={{ color: '#b8956a', fontFamily: 'JetBrains Mono, monospace' }}>
              Indian Railways — NR Zone
            </p>
          </div>
        </div>
        <button
          onClick={() => setShowTatkal(!showTatkal)}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer"
          style={{
            background: showTatkal ? 'rgba(232,184,75,0.2)' : 'rgba(92,58,30,0.4)',
            border: showTatkal ? '1px solid rgba(232,184,75,0.5)' : '1px solid rgba(200,160,96,0.2)',
            color: showTatkal ? '#e8b84b' : '#b8956a'
          }}
        >
          <Zap className="w-3 h-3" />
          Tatkal
        </button>
      </div>

      {/* Station Selector */}
      <div className="px-5 py-3 flex gap-2 items-center">
        <div className="flex-1">
          <label className="block text-[10px] font-semibold uppercase tracking-wider mb-1" style={{ color: '#b8956a' }}>From</label>
          <div className="relative">
            <select
              value={selectedOrigin}
              onChange={e => {
                setSelectedOrigin(e.target.value);
                if (e.target.value === selectedDest) setSelectedDest(STATION_CODES.find(s => s.code !== e.target.value)?.code || 'CDG');
              }}
              className="w-full rounded-lg px-3 py-2 text-sm font-semibold appearance-none cursor-pointer pr-8 focus:outline-none"
              style={{
                background: 'rgba(44,26,14,0.8)',
                border: '1px solid rgba(200,160,96,0.25)',
                color: '#f5e6d3',
                fontFamily: 'Inter, sans-serif'
              }}
            >
              {STATION_CODES.map(s => (
                <option key={s.code} value={s.code} style={{ background: '#2c1a0e', color: '#f5e6d3' }}>
                  {s.code} — {s.name}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 pointer-events-none" style={{ color: '#c8a060' }} />
          </div>
        </div>

        <div className="flex items-end pb-1">
          <span className="text-lg font-bold" style={{ color: '#c8a060' }}>→</span>
        </div>

        <div className="flex-1">
          <label className="block text-[10px] font-semibold uppercase tracking-wider mb-1" style={{ color: '#b8956a' }}>To</label>
          <div className="relative">
            <select
              value={selectedDest}
              onChange={e => setSelectedDest(e.target.value)}
              className="w-full rounded-lg px-3 py-2 text-sm font-semibold appearance-none cursor-pointer pr-8 focus:outline-none"
              style={{
                background: 'rgba(44,26,14,0.8)',
                border: '1px solid rgba(200,160,96,0.25)',
                color: '#f5e6d3',
                fontFamily: 'Inter, sans-serif'
              }}
            >
              {validDestinations.map(s => (
                <option key={s.code} value={s.code} style={{ background: '#2c1a0e', color: '#f5e6d3' }}>
                  {s.code} — {s.name}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 pointer-events-none" style={{ color: '#c8a060' }} />
          </div>
        </div>
      </div>

      {/* Distance Badge */}
      {fareData && (
        <div className="mx-5 mb-3 flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs"
          style={{ background: 'rgba(200,160,96,0.08)', border: '1px solid rgba(200,160,96,0.15)' }}>
          <Train className="w-3.5 h-3.5" style={{ color: '#c8a060' }} />
          <span style={{ color: '#b8956a' }}>Distance:</span>
          <span className="font-bold font-mono" style={{ color: '#f5e6d3' }}>{fareData.distanceKm} km</span>
          <span className="ml-auto text-[10px] font-mono" style={{ color: '#b8956a' }}>
            Train #12011 · Kalka Shatabdi
          </span>
        </div>
      )}

      {/* Fare Grid */}
      <div className="flex-1 overflow-y-auto px-5 pb-4 space-y-1.5 max-h-[280px]">
        {fareData ? (
          INDIAN_RAILWAY_FARES.classes.map(cls => {
            const fare = showTatkal ? cls.tatkalFare : (fareData[cls.id] || 0);
            const scaledFare = fareData[cls.id] || 0;
            const tatkalFare = Math.round(scaledFare * (cls.tatkalFare / cls.baseFare));
            const displayFare = showTatkal ? tatkalFare : scaledFare;
            return (
              <div key={cls.id}
                className="flex items-center justify-between px-3.5 py-2.5 rounded-xl transition-all cursor-default group"
                style={{ background: 'rgba(44,26,14,0.6)', border: '1px solid rgba(200,160,96,0.1)' }}>
                <div className="flex items-center gap-2.5">
                  <span className="text-base leading-none">{cls.icon}</span>
                  <div>
                    <div className="text-xs font-bold" style={{ color: '#f5e6d3' }}>{cls.name}</div>
                    <div className="text-[10px] font-mono" style={{ color: '#b8956a' }}>{cls.shortName} · {cls.availability}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-black font-mono" style={{ color: '#c8a060' }}>
                    ₹{displayFare.toLocaleString('en-IN')}
                  </div>
                  {showTatkal && (
                    <div className="text-[10px] font-mono line-through" style={{ color: '#5c3a1e' }}>
                      ₹{scaledFare.toLocaleString('en-IN')}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <div className="flex flex-col items-center justify-center py-6 text-center" style={{ color: '#b8956a' }}>
            <Info className="w-8 h-8 mb-2 opacity-40" style={{ color: '#c8a060' }} />
            <p className="text-sm">No direct fare found for this pair.</p>
            <p className="text-xs mt-1 opacity-70">Select a valid station pair.</p>
          </div>
        )}
      </div>

      {/* Footer note */}
      <div className="px-5 py-2.5 border-t text-[10px] flex items-center gap-1.5"
        style={{ borderColor: 'rgba(200,160,96,0.12)', color: '#5c3a1e' }}>
        <Tag className="w-3 h-3" />
        <span>Fares indicative. {showTatkal ? 'Tatkal charges include base + surcharge.' : 'Base fares per Indian Railways NR zone.'}</span>
      </div>
    </div>
  );
}
