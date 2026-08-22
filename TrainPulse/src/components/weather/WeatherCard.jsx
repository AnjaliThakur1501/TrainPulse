import React from 'react';
import { Cloud, Sun, CloudRain, CloudFog, Wind, Eye, Thermometer, AlertCircle } from 'lucide-react';
import { WEATHER_PRESETS } from '../../data/mockWeather';

export default function WeatherCard({ currentWeatherId = 'clear', onWeatherChange, className = '' }) {
  const activeWeather = WEATHER_PRESETS.find(w => w.id === currentWeatherId) || WEATHER_PRESETS[0];

  const getWeatherIcon = (id) => {
    switch (id) {
      case 'rain':  return <CloudRain className="w-6 h-6" style={{ color: '#60a5fa' }} />;
      case 'fog':   return <CloudFog  className="w-6 h-6" style={{ color: '#e8b84b' }} />;
      case 'storm': return <Wind      className="w-6 h-6" style={{ color: '#c084fc' }} />;
      default:      return <Sun       className="w-6 h-6" style={{ color: '#fbbf24' }} />;
    }
  };

  return (
    <div className={`rounded-2xl p-4 sm:p-5 shadow-xl flex flex-col justify-between ${className}`}
      style={{ background: 'rgba(28,16,10,0.9)', border: '1px solid rgba(200,160,96,0.15)', backdropFilter: 'blur(12px)' }}>

      {/* Header */}
      <div className="flex items-center justify-between pb-3 mb-3.5" style={{ borderBottom: '1px solid rgba(200,160,96,0.1)' }}>
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg" style={{ background: 'rgba(200,160,96,0.1)', border: '1px solid rgba(200,160,96,0.25)' }}>
            <Cloud className="w-4 h-4" style={{ color: '#c8a060' }} />
          </div>
          <div>
            <h3 className="text-sm font-bold tracking-wide" style={{ color: '#f5e6d3', fontFamily: 'Playfair Display, serif' }}>
              Corridor Weather
            </h3>
            <p className="text-xs" style={{ color: '#b8956a' }}>Environmental factors &amp; speed restrictions</p>
          </div>
        </div>
        <span className="text-[10px] font-mono px-2 py-0.5 rounded" style={{ background: 'rgba(200,160,96,0.1)', color: '#b8956a' }}>
          Live Feed
        </span>
      </div>

      {/* Current Weather */}
      <div className="p-3.5 rounded-xl flex flex-wrap items-center justify-between gap-4 mb-3.5"
        style={{ background: 'rgba(14,8,6,0.7)', border: '1px solid rgba(200,160,96,0.1)' }}>
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl" style={{ background: 'rgba(44,26,14,0.8)', border: '1px solid rgba(200,160,96,0.15)' }}>
            {getWeatherIcon(activeWeather.id)}
          </div>
          <div>
            <span className="text-base font-extrabold block" style={{ color: '#f5e6d3' }}>{activeWeather.condition}</span>
            <span className="text-xs font-mono" style={{ color: '#b8956a' }}>{activeWeather.description}</span>
          </div>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5" style={{ color: '#d4b07a' }}>
            <Thermometer className="w-4 h-4" style={{ color: '#e8b84b' }} />
            <span className="font-mono font-bold text-sm">{activeWeather.temp}</span>
          </div>
          <div className="flex items-center gap-1.5" style={{ color: '#d4b07a' }}>
            <Eye className="w-4 h-4" style={{ color: '#c8a060' }} />
            <span className="font-mono font-bold">{activeWeather.visibility}</span>
          </div>
        </div>
      </div>

      {/* Impact banner */}
      <div className="p-2.5 rounded-lg flex items-center justify-between text-xs mb-3.5"
        style={{ background: 'rgba(200,160,96,0.06)', border: '1px solid rgba(200,160,96,0.15)' }}>
        <span className="flex items-center gap-1.5" style={{ color: '#b8956a' }}>
          <AlertCircle className="w-3.5 h-3.5" style={{ color: '#c8a060' }} /> Operating Rail Impact:
        </span>
        <span className="font-bold font-mono" style={{ color: '#c8a060' }}>{activeWeather.impact}</span>
      </div>

      {/* Presets */}
      <div>
        <span className="text-[11px] font-semibold block mb-2" style={{ color: '#b8956a' }}>
          Simulate Atmospheric Conditions:
        </span>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {WEATHER_PRESETS.map(preset => (
            <button key={preset.id}
              onClick={() => onWeatherChange && onWeatherChange(preset.id)}
              className="px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-all cursor-pointer text-left"
              style={activeWeather.id === preset.id
                ? { background: 'linear-gradient(135deg, rgba(200,160,96,0.2), rgba(184,115,51,0.15))', border: '1px solid rgba(200,160,96,0.45)', color: '#c8a060', boxShadow: '0 2px 12px rgba(200,160,96,0.15)' }
                : { background: 'rgba(14,8,6,0.6)', border: '1px solid rgba(200,160,96,0.1)', color: '#b8956a' }}>
              <span className="block truncate">{preset.name}</span>
              <span className="text-[10px] font-mono opacity-80">{preset.temp}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
