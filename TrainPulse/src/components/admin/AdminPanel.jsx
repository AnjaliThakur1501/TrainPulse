import React, { useState, useEffect, useRef } from 'react';
import {
  Settings, Train, MapPin, IndianRupee, Radio, ClipboardList,
  Save, RotateCcw, Plus, Trash2, Edit3, CheckCircle,
  AlertTriangle, ChevronRight, LogOut, Zap
} from 'lucide-react';
import { INDIAN_RAILWAY_FARES } from '../../data/mockRoute';

const CARD = {
  background: 'rgba(28,16,10,0.9)',
  border: '1px solid rgba(200,160,96,0.15)',
  borderRadius: '1rem',
  padding: '1.25rem'
};
const INPUT_STYLE = {
  background: 'rgba(44,26,14,0.8)',
  border: '1px solid rgba(200,160,96,0.2)',
  color: '#f5e6d3',
  borderRadius: '0.625rem',
  padding: '0.5rem 0.875rem',
  fontSize: '0.875rem',
  width: '100%',
  outline: 'none',
  fontFamily: 'Inter, sans-serif'
};
const LABEL_STYLE = {
  display: 'block',
  fontSize: '0.65rem',
  fontWeight: 600,
  textTransform: 'uppercase',
  letterSpacing: '0.08em',
  color: '#b8956a',
  marginBottom: '0.375rem'
};
const BTN_GOLD = {
  background: 'linear-gradient(135deg, #c8a060, #b87333)',
  color: '#0e0806',
  border: 'none',
  borderRadius: '0.625rem',
  padding: '0.5rem 1rem',
  fontWeight: 700,
  fontSize: '0.8rem',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  gap: '0.375rem'
};
const BTN_GHOST = {
  background: 'rgba(92,58,30,0.3)',
  color: '#b8956a',
  border: '1px solid rgba(200,160,96,0.2)',
  borderRadius: '0.625rem',
  padding: '0.5rem 1rem',
  fontWeight: 600,
  fontSize: '0.8rem',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  gap: '0.375rem'
};

const TABS = [
  { id: 'train',   label: 'Train',    icon: Train },
  { id: 'station', label: 'Stations', icon: MapPin },
  { id: 'fare',    label: 'Fares',    icon: IndianRupee },
  { id: 'map',     label: 'Map Ctrl', icon: Radio },
  { id: 'log',     label: 'Audit Log',icon: ClipboardList }
];

function Toast({ message, type }) {
  if (!message) return null;
  const colors = type === 'success'
    ? { bg: 'rgba(52,211,153,0.15)', border: 'rgba(52,211,153,0.4)', text: '#6ee7b7' }
    : { bg: 'rgba(239,68,68,0.15)', border: 'rgba(239,68,68,0.4)', text: '#fca5a5' };
  return (
    <div className="fixed top-6 right-6 z-[9999] flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold fade-up"
      style={{ background: colors.bg, border: `1px solid ${colors.border}`, color: colors.text, boxShadow: '0 8px 32px rgba(0,0,0,0.5)' }}>
      <CheckCircle className="w-4 h-4" />
      {message}
    </div>
  );
}

export default function AdminPanel({ trainData, stations, stationPairFares, onUpdateTrain, onUpdateStations, onUpdateFares, onLogout }) {
  const [activeTab, setActiveTab] = useState('train');
  const [toast, setToast] = useState({ message: '', type: '' });
  const [auditLog, setAuditLog] = useState([
    { time: new Date().toLocaleTimeString(), action: 'Admin session started', actor: 'admin', type: 'info' }
  ]);

  // Station Pair Fare editor states
  const [fareOrigin, setFareOrigin] = useState('NDLS');
  const [fareDest, setFareDest] = useState('HWH');
  const [localFares, setLocalFares] = useState({});
  const [localDistance, setLocalDistance] = useState(0);

  const faresSource = stationPairFares || {};

  useEffect(() => {
    const key = `${fareOrigin}-${fareDest}`;
    const reverseKey = `${fareDest}-${fareOrigin}`;
    const data = faresSource[key] || faresSource[reverseKey] || { distanceKm: 100, EC: 300, CC: 150, "1A": 500, "2A": 300, "3A": 200, SL: 100, "2S": 50 };
    setLocalFares(data);
    setLocalDistance(data.distanceKm || 0);
  }, [fareOrigin, fareDest, stationPairFares]);

  // Local editable copies
  const [editTrain, setEditTrain] = useState({
    trainNumber: trainData?.trainNumber || '12011',
    trainName: trainData?.trainName || 'Kalka Shatabdi Express',
    currentSpeed: trainData?.currentSpeed || 92,
    currentDelay: trainData?.currentDelay || 14,
    signalStatus: trainData?.signalStatus || 'Green (All Clear)',
    status: trainData?.status || 'In Transit'
  });
  const [editStations, setEditStations] = useState(stations ? JSON.parse(JSON.stringify(stations.filter(s => s.scheduledArrival))) : []);
  const [editFares, setEditFares] = useState(INDIAN_RAILWAY_FARES.classes.map(c => ({ ...c })));
  const [overrideCoords, setOverrideCoords] = useState({
    lat: trainData?.currentCoordinates?.[0] || 29.758,
    lng: trainData?.currentCoordinates?.[1] || 76.965
  });

  // Sync props to local states
  useEffect(() => {
    if (trainData) {
      setEditTrain({
        trainNumber: trainData.trainNumber || '12011',
        trainName: trainData.trainName || 'Kalka Shatabdi Express',
        currentSpeed: trainData.currentSpeed || 92,
        currentDelay: trainData.currentDelay || 14,
        signalStatus: trainData.signalStatus || 'Green (All Clear)',
        status: trainData.status || 'In Transit'
      });
      if (trainData.currentCoordinates) {
        setOverrideCoords({
          lat: trainData.currentCoordinates[0] || 29.758,
          lng: trainData.currentCoordinates[1] || 76.965
        });
      }
    }
  }, [trainData]);

  useEffect(() => {
    if (stations) {
      setEditStations(JSON.parse(JSON.stringify(stations.filter(s => s.scheduledArrival))));
    }
  }, [stations]);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast({ message: '', type: '' }), 3000);
  };

  const addLog = (action, type = 'success') => {
    setAuditLog(prev => [{
      time: new Date().toLocaleTimeString(),
      action,
      actor: 'admin',
      type
    }, ...prev.slice(0, 49)]);
  };

  /* ── Train Tab ── */
  const TrainTab = () => (
    <div className="space-y-4 fade-up">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {[
          { key: 'trainNumber', label: 'Train Number', type: 'text' },
          { key: 'trainName', label: 'Train Name', type: 'text' },
          { key: 'currentSpeed', label: 'Current Speed (km/h)', type: 'number' },
          { key: 'currentDelay', label: 'Current Delay (mins)', type: 'number' }
        ].map(field => (
          <div key={field.key}>
            <label style={LABEL_STYLE}>{field.label}</label>
            <input
              type={field.type}
              value={editTrain[field.key]}
              onChange={e => setEditTrain(prev => ({ ...prev, [field.key]: field.type === 'number' ? Number(e.target.value) : e.target.value }))}
              style={INPUT_STYLE}
            />
          </div>
        ))}
      </div>
      <div>
        <label style={LABEL_STYLE}>Signal Status</label>
        <select value={editTrain.signalStatus}
          onChange={e => setEditTrain(prev => ({ ...prev, signalStatus: e.target.value }))}
          style={{ ...INPUT_STYLE, cursor: 'pointer' }}>
          {['Green (All Clear)', 'Green (Priority High Speed)', 'Double Yellow (Caution Yard Entry)', 'Amber (Caution Order 40 km/h)', 'Red (Stop & Proceed)'].map(s => (
            <option key={s} value={s} style={{ background: '#2c1a0e', color: '#f5e6d3' }}>{s}</option>
          ))}
        </select>
      </div>
      <div>
        <label style={LABEL_STYLE}>Operational Status</label>
        <select value={editTrain.status}
          onChange={e => setEditTrain(prev => ({ ...prev, status: e.target.value }))}
          style={{ ...INPUT_STYLE, cursor: 'pointer' }}>
          {['In Transit', 'At Station', 'Terminated', 'Cancelled', 'Diverted'].map(s => (
            <option key={s} value={s} style={{ background: '#2c1a0e', color: '#f5e6d3' }}>{s}</option>
          ))}
        </select>
      </div>
      <div className="flex gap-3 pt-2">
        <button style={BTN_GOLD} onClick={() => {
          if (onUpdateTrain) onUpdateTrain({
            trainNumber: editTrain.trainNumber,
            trainName: editTrain.trainName,
            currentSpeed: Number(editTrain.currentSpeed),
            currentDelay: Number(editTrain.currentDelay),
            currentDelayFormatted: Number(editTrain.currentDelay) === 0 ? 'On Time' : `+${editTrain.currentDelay} mins`,
            signalStatus: editTrain.signalStatus,
            status: editTrain.status
          });
          addLog(`Train data updated — Speed: ${editTrain.currentSpeed} km/h, Delay: +${editTrain.currentDelay} mins`);
          showToast('Train data updated successfully');
        }}>
          <Save className="w-3.5 h-3.5" /> Apply Changes
        </button>
        <button style={BTN_GHOST} onClick={() => { setEditTrain({ trainNumber: trainData?.trainNumber, trainName: trainData?.trainName, currentSpeed: trainData?.currentSpeed, currentDelay: trainData?.currentDelay, signalStatus: trainData?.signalStatus, status: trainData?.status }); }}>
          <RotateCcw className="w-3.5 h-3.5" /> Reset
        </button>
      </div>
    </div>
  );

  /* ── Station Tab ── */
  const StationTab = () => (
    <div className="space-y-3 fade-up">
      <div className="flex justify-between items-center mb-2">
        <span className="text-xs" style={{ color: '#b8956a' }}>{editStations.length} stations on this corridor</span>
      </div>
      {editStations.map((stn, idx) => (
        <div key={stn.id} className="rounded-xl p-4 space-y-3" style={{ background: 'rgba(44,26,14,0.6)', border: '1px solid rgba(200,160,96,0.12)' }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold font-mono" style={{ background: 'rgba(200,160,96,0.15)', color: '#c8a060' }}>
                {stn.code}
              </span>
              <span className="text-sm font-semibold" style={{ color: '#f5e6d3' }}>{stn.name}</span>
            </div>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${stn.status === 'departed' ? 'bg-green-900/40 text-green-400' : stn.status === 'active' ? 'bg-amber-900/40 text-amber-400' : 'bg-blue-900/40 text-blue-400'}`}>
              {stn.status}
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {[
              { key: 'delay', label: 'Delay (mins)', type: 'number' },
              { key: 'platform', label: 'Platform', type: 'text' },
              { key: 'predictedArrival', label: 'Pred. Arrival', type: 'text' }
            ].map(f => (
              <div key={f.key}>
                <label style={{ ...LABEL_STYLE, fontSize: '0.6rem' }}>{f.label}</label>
                <input type={f.type} value={stn[f.key] || ''}
                  onChange={e => {
                    const updated = [...editStations];
                    updated[idx] = { ...updated[idx], [f.key]: f.type === 'number' ? Number(e.target.value) : e.target.value };
                    if (f.key === 'delay') updated[idx].delayFormatted = Number(e.target.value) === 0 ? 'On Time' : `+${e.target.value} mins`;
                    setEditStations(updated);
                  }}
                  style={{ ...INPUT_STYLE, padding: '0.4rem 0.75rem', fontSize: '0.8rem' }} />
              </div>
            ))}
          </div>
        </div>
      ))}
      <button style={BTN_GOLD} onClick={() => {
        if (onUpdateStations) onUpdateStations(editStations);
        addLog(`Station data updated for ${editStations.length} stations`);
        showToast('Station data applied to live view');
      }}>
        <Save className="w-3.5 h-3.5" /> Apply Station Changes
      </button>
    </div>
  );

  /* ── Fare Tab ── */
  const FareTab = () => {
    const STATIONS_LIST = stations.map(s => ({ code: s.code, name: s.name }));
    const validDestinations = STATIONS_LIST.filter(s => s.code !== fareOrigin);

    return (
      <div className="space-y-4 fade-up">
        <p className="text-xs mb-1" style={{ color: '#b8956a' }}>
          Select any origin and destination station pair to manage custom base fares and distances.
        </p>

        {/* Station Selectors */}
        <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl" style={{ background: 'rgba(44,26,14,0.4)', border: '1px solid rgba(200,160,96,0.1)' }}>
          <div>
            <label style={LABEL_STYLE}>From (Origin)</label>
            <select
              value={fareOrigin}
              onChange={e => {
                setFareOrigin(e.target.value);
                if (e.target.value === fareDest) {
                  const firstAlt = STATIONS_LIST.find(s => s.code !== e.target.value)?.code || 'HWH';
                  setFareDest(firstAlt);
                }
              }}
              style={{ ...INPUT_STYLE, width: '100%', cursor: 'pointer' }}
            >
              {STATIONS_LIST.map(stn => (
                <option key={stn.code} value={stn.code} style={{ background: '#2c1a0e', color: '#f5e6d3' }}>
                  {stn.code} — {stn.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={LABEL_STYLE}>To (Destination)</label>
            <select
              value={fareDest}
              onChange={e => setFareDest(e.target.value)}
              style={{ ...INPUT_STYLE, width: '100%', cursor: 'pointer' }}
            >
              {validDestinations.map(stn => (
                <option key={stn.code} value={stn.code} style={{ background: '#2c1a0e', color: '#f5e6d3' }}>
                  {stn.code} — {stn.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Distance Edit */}
        <div className="p-3.5 rounded-xl" style={{ background: 'rgba(44,26,14,0.4)', border: '1px solid rgba(200,160,96,0.1)' }}>
          <label style={LABEL_STYLE}>Inter-Station Distance (km)</label>
          <input
            type="number"
            value={localDistance}
            onChange={e => setLocalDistance(Number(e.target.value))}
            style={{ ...INPUT_STYLE, width: '120px' }}
          />
        </div>

        {/* Class Fares List */}
        <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
          {INDIAN_RAILWAY_FARES.classes.map(cls => (
            <div key={cls.id} className="flex items-center justify-between gap-3 p-3 rounded-xl" style={{ background: 'rgba(44,26,14,0.6)', border: '1px solid rgba(200,160,96,0.1)' }}>
              <div className="flex items-center gap-2.5">
                <span className="text-lg">{cls.icon}</span>
                <div>
                  <div className="text-xs font-bold" style={{ color: '#f5e6d3' }}>{cls.name}</div>
                  <div className="text-[10px]" style={{ color: '#b8956a' }}>{cls.shortName}</div>
                </div>
              </div>
              <div className="flex gap-2">
                <div>
                  <label style={{ ...LABEL_STYLE, fontSize: '0.65rem', marginBottom: '2px' }}>Base Fare (₹)</label>
                  <input
                    type="number"
                    value={localFares[cls.id] || 0}
                    onChange={e => setLocalFares(prev => ({ ...prev, [cls.id]: Number(e.target.value) }))}
                    style={{ ...INPUT_STYLE, width: '90px', padding: '0.35rem 0.625rem', fontSize: '0.8rem', textAlign: 'right' }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Save Button */}
        <button
          style={BTN_GOLD}
          onClick={() => {
            const key = `${fareOrigin}-${fareDest}`;
            const reverseKey = `${fareDest}-${fareOrigin}`;
            const actualKey = faresSource[key] ? key : (faresSource[reverseKey] ? reverseKey : key);

            const updatedFaresSource = {
              ...faresSource,
              [actualKey]: {
                ...localFares,
                distanceKm: localDistance
              }
            };
            if (onUpdateFares) {
              onUpdateFares(updatedFaresSource);
            }
            addLog(`Fares updated: ${fareOrigin} ↔ ${fareDest} (${localDistance} km)`);
            showToast(`Fares saved for ${fareOrigin} ↔ ${fareDest}`);
          }}
        >
          <Save className="w-3.5 h-3.5" /> Save Fare Changes
        </button>
      </div>
    );
  };

  /* ── Map Control Tab ── */
  const MapTab = () => (
    <div className="space-y-4 fade-up">
      <p className="text-xs" style={{ color: '#b8956a' }}>Override the live train GPS coordinates for simulation or demonstration purposes.</p>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label style={LABEL_STYLE}>Latitude</label>
          <input type="number" step="0.0001" value={overrideCoords.lat}
            onChange={e => setOverrideCoords(p => ({ ...p, lat: parseFloat(e.target.value) }))}
            style={INPUT_STYLE} />
        </div>
        <div>
          <label style={LABEL_STYLE}>Longitude</label>
          <input type="number" step="0.0001" value={overrideCoords.lng}
            onChange={e => setOverrideCoords(p => ({ ...p, lng: parseFloat(e.target.value) }))}
            style={INPUT_STYLE} />
        </div>
      </div>
      <div className="p-3 rounded-xl text-xs font-mono" style={{ background: 'rgba(44,26,14,0.5)', border: '1px solid rgba(200,160,96,0.1)', color: '#b8956a' }}>
        Current: [{overrideCoords.lat}, {overrideCoords.lng}] — Indian Railways Mainline
      </div>
      <div className="grid grid-cols-2 gap-3">
        {[
          { label: '📍 Srinagar (SINA)', lat: 34.0152, lng: 74.8872 },
          { label: '📍 New Delhi (NDLS)', lat: 28.6431, lng: 77.2197 },
          { label: '📍 Mumbai (CSMT)', lat: 18.9400, lng: 72.8353 },
          { label: '📍 Chennai (MAS)', lat: 13.0827, lng: 80.2707 },
          { label: '📍 Howrah (HWH)', lat: 22.5834, lng: 88.3432 },
          { label: '📍 Patna (PNBE)', lat: 25.6022, lng: 85.1376 },
          { label: '📍 Agartala (AGTL)', lat: 23.8058, lng: 91.2794 }
        ].map(preset => (
          <button key={preset.label}
            onClick={() => setOverrideCoords({ lat: preset.lat, lng: preset.lng })}
            style={{ ...BTN_GHOST, justifyContent: 'flex-start', fontSize: '0.75rem', padding: '0.5rem 0.75rem' }}>
            {preset.label}
          </button>
        ))}
      </div>
      <button style={BTN_GOLD} onClick={() => {
        if (onUpdateTrain) onUpdateTrain({ currentCoordinates: [overrideCoords.lat, overrideCoords.lng] });
        addLog(`GPS override: [${overrideCoords.lat}, ${overrideCoords.lng}]`);
        showToast('Train position overridden on map');
      }}>
        <Zap className="w-3.5 h-3.5" /> Apply GPS Override
      </button>
    </div>
  );

  /* ── Audit Log Tab ── */
  const LogTab = () => (
    <div className="space-y-1.5 fade-up">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold" style={{ color: '#b8956a' }}>{auditLog.length} log entries</span>
        <button style={{ ...BTN_GHOST, padding: '0.3rem 0.75rem', fontSize: '0.7rem' }}
          onClick={() => { setAuditLog([{ time: new Date().toLocaleTimeString(), action: 'Log cleared by admin', actor: 'admin', type: 'warning' }]); }}>
          <RotateCcw className="w-3 h-3" /> Clear
        </button>
      </div>
      <div className="space-y-1.5 max-h-[400px] overflow-y-auto">
        {auditLog.map((log, i) => (
          <div key={i} className="flex items-start gap-3 px-3 py-2 rounded-lg text-xs"
            style={{ background: 'rgba(44,26,14,0.5)', border: '1px solid rgba(200,160,96,0.08)' }}>
            <span className="font-mono shrink-0" style={{ color: '#5c3a1e', fontSize: '0.7rem' }}>{log.time}</span>
            <span className={`flex-1 ${log.type === 'success' ? 'text-green-400' : log.type === 'warning' ? 'text-amber-400' : ''}`}
              style={log.type === 'info' ? { color: '#b8956a' } : {}}>
              {log.action}
            </span>
            <span className="shrink-0 font-mono text-[10px]" style={{ color: '#5c3a1e' }}>{log.actor}</span>
          </div>
        ))}
      </div>
    </div>
  );

  const RENDER = { train: TrainTab, station: StationTab, fare: FareTab, map: MapTab, log: LogTab };
  const ActiveComponent = RENDER[activeTab];

  return (
    <div className="min-h-screen" style={{ background: '#0e0806' }}>
      <Toast {...toast} />

      {/* Admin Header */}
      <div className="sticky top-0 z-40 px-4 lg:px-8 py-3 flex items-center justify-between"
        style={{ background: 'rgba(14,8,6,0.97)', borderBottom: '1px solid rgba(200,160,96,0.15)', backdropFilter: 'blur(12px)' }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #5c3a1e, #c8a060)' }}>
            <Settings className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 style={{ color: '#f5e6d3', fontFamily: 'Playfair Display, serif', fontSize: '1rem', fontWeight: 700, lineHeight: 1.2 }}>
              Admin Control Panel
            </h1>
            <p style={{ color: '#b8956a', fontSize: '0.7rem', fontFamily: 'JetBrains Mono, monospace' }}>
              Northern Railway — NR-DLI Operations
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold font-mono"
            style={{ background: 'rgba(200,160,96,0.1)', border: '1px solid rgba(200,160,96,0.2)', color: '#c8a060' }}>
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            ADMIN SESSION
          </div>
          <button onClick={onLogout} style={{ ...BTN_GHOST, padding: '0.4rem 0.75rem' }}>
            <LogOut className="w-3.5 h-3.5" /> Exit
          </button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto p-4 lg:p-6 grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-6">
        
        {/* Sidebar Nav */}
        <div className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0">
          {TABS.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer whitespace-nowrap lg:whitespace-normal"
                style={{
                  background: isActive ? 'linear-gradient(135deg, rgba(200,160,96,0.2), rgba(184,115,51,0.15))' : 'transparent',
                  border: isActive ? '1px solid rgba(200,160,96,0.35)' : '1px solid transparent',
                  color: isActive ? '#c8a060' : '#b8956a',
                  textAlign: 'left',
                  width: '100%'
                }}>
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
                {isActive && <ChevronRight className="w-3.5 h-3.5 ml-auto hidden lg:block" />}
              </button>
            );
          })}
        </div>

        {/* Main Content */}
        <div className="rounded-2xl p-5 lg:p-6"
          style={{ background: 'rgba(28,16,10,0.85)', border: '1px solid rgba(200,160,96,0.15)', minHeight: '500px' }}>
          <h2 className="text-base font-bold mb-5" style={{ color: '#f5e6d3', fontFamily: 'Playfair Display, serif', borderBottom: '1px solid rgba(200,160,96,0.12)', paddingBottom: '0.875rem' }}>
            {TABS.find(t => t.id === activeTab)?.label} Management
          </h2>
          <ActiveComponent />
        </div>
      </div>
    </div>
  );
}
