import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import RailwayMap from './components/RailwayMap/RailwayMap';
import { AnalyticsSection } from './components/Analytics';
import PredictionCard from './components/prediction/PredictionCard';
import PredictionFactors from './components/prediction/PredictionFactors';
import WhatIfSimulator from './components/simulation/WhatIfSimulator';
import RouteTimeline from './components/train/RouteTimeline';
import StationTable from './components/train/StationTable';
import WeatherCard from './components/weather/WeatherCard';
import ErrorState from './components/common/ErrorState';
import FareCard from './components/fare/FareCard';
import AdminLogin from './components/admin/AdminLogin';
import AdminPanel from './components/admin/AdminPanel';
import {
  MOCK_STATIONS,
  MOCK_TRAIN_DATA,
  RAIL_CORRIDOR_PATH,
  MOCK_SPEED_HISTORY,
  STATION_PAIR_FARES,
  formatETAComparisonData,
  getCorridorTelemetryAtDistance
} from './data/mockRoute';
import { predictETA } from './services/predictionApi';
import {
  Train,
  Clock,
  Gauge,
  MapPin,
  Navigation,
  Play,
  Pause,
  Sparkles,
  Sliders,
  BarChart2,
  Calendar,
  Shield,
  Coffee,
  LayoutDashboard
} from 'lucide-react';

/* ── Shared style tokens ── */
const CARD     = `rounded-2xl border shadow-xl transition-all`;
const CARD_BG  = `bg-[rgba(28,16,10,0.9)] border-[rgba(200,160,96,0.15)]`;
const CARD_HVR = `hover:border-[rgba(200,160,96,0.3)]`;

export default function App() {
  /* ── Admin ── */
  const [showAdmin,       setShowAdmin]       = useState(false);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);

  /* ── Core simulation state ── */
  const [selectedStation,   setSelectedStation]   = useState(null);
  const [stations,          setStations]          = useState(MOCK_STATIONS);
  const [trainData,         setTrainData]         = useState(MOCK_TRAIN_DATA);
  const [speedHistory,      setSpeedHistory]      = useState(MOCK_SPEED_HISTORY);
  const [currentWeatherId,  setCurrentWeatherId]  = useState('clear');
  const [_simStep,          setSimStep]           = useState(0);
  const [isAutoSimulating,  setIsAutoSimulating]  = useState(false);
  const [stationPairFares,  setStationPairFares]  = useState(STATION_PAIR_FARES);

  /* ── AI Prediction ── */
  const [aiPrediction, setAiPrediction] = useState({
    eta: '11:20 AM',
    expectedDelay: 14,
    confidence: 0.91,
    delayTrend: 'improving',
    reason: 'Train speed is currently above the historical average on Nilokheri-Kurukshetra stretch.',
    factors: [
      { name: 'Traction Velocity',     description: '92 km/h vs 85 km/h nominal',       impact: 'positive', value: '-2 min (recovering)' },
      { name: 'Accumulated Delay',     description: 'Current section delay: 14 mins',    impact: 'negative', value: '+14 min baseline' },
      { name: 'Corridor Weather',      description: 'Clear & Normal conditions',         impact: 'positive', value: 'Optimal (0 min)' },
      { name: 'Historical Performance',description: 'Corridor punctuality rating 88%',  impact: 'positive', value: '-1.5 min adjustment' }
    ]
  });

  const [appliedScenario, setAppliedScenario] = useState(null);
  const [apiError,        setApiError]        = useState(null);

  /* ── Active tab: 'dashboard' | 'whatif' | 'analytics' | 'timetable' ── */
  const [activeTab, setActiveTab] = useState('dashboard');

  const etaData = useMemo(() => formatETAComparisonData(stations), [stations]);

  /* ── Handlers ── */
  const handleStationClick = (stn) => setSelectedStation(stn);
  const handleTrainClick   = () => {};

  const updatePrediction = useCallback(async (currentTelemetry, weatherId) => {
    try {
      const result = await predictETA({
        trainId:               currentTelemetry.trainNumber,
        currentSpeed:          currentTelemetry.currentSpeed,
        distanceRemaining:     (currentTelemetry.totalDistanceKm || 266) - (currentTelemetry.completedDistanceKm || 138),
        currentDelay:          currentTelemetry.currentDelay,
        previousDelay:         Math.max(0, currentTelemetry.currentDelay - 3),
        stationHalt:           3,
        historicalPerformance: 0.88,
        weather:               weatherId,
        trackCondition:        weatherId === 'rain' ? 'wet' : 'normal',
        cautionOrder:          false
      });
      setAiPrediction(result);
      setApiError(null);
    } catch {
      setApiError('Remote ML API unreachable. Fallback to local physics inference engine.');
    }
  }, []);

  const handleSimulatePredictionUpdate = useCallback((customTargetStep = null) => {
    setSimStep(prevStep => {
      const nextStep = customTargetStep !== null ? customTargetStep : (prevStep + 1) % 6;
      let newTelemetry = { ...trainData };
      let newStations  = [...stations];
      let newSpeedHist = [...speedHistory];

      if (nextStep === 1) {
        // Approaching Lucknow Charbagh
        const t = getCorridorTelemetryAtDistance(9130, newStations, 11300);
        newTelemetry = { ...trainData, ...t, currentSpeed: 105, currentDelay: 11, currentDelayFormatted: '+11 mins', signalStatus: 'Green (Priority High Speed)', nextStationETA: '11:41 AM', currentStation: 'Approaching Lucknow (LKO)', lastPassedStationCode: 'PNBE', nextStation: 'Lucknow Charbagh (LKO)', nextStationCode: 'LKO' };
        newStations  = newStations.map(s => {
          if (s.id === 'lko') return { ...s, status: 'active', delay: 11, delayFormatted: '+11 mins', predictedArrival: '11:41 AM', predictedDeparture: '11:51 AM' };
          if (s.id === 'ghy') return { ...s, delay: 11, delayFormatted: '+11 mins', predictedArrival: '02:26 AM' };
          return s;
        });
      } else if (nextStep === 2) {
        // Approaching Guwahati
        const t = getCorridorTelemetryAtDistance(10130, newStations, 11300);
        newTelemetry = { ...trainData, ...t, currentSpeed: 95, currentDelay: 12, currentDelayFormatted: '+12 mins', signalStatus: 'Double Yellow (Caution Yard Entry)', nextStationETA: '02:27 AM', currentStation: 'Approaching Guwahati (GHY)', lastPassedStationCode: 'LKO', nextStation: 'Guwahati (GHY)', nextStationCode: 'GHY' };
        newStations  = newStations.map(s => {
          if (s.id === 'lko') return { ...s, status: 'departed' };
          if (s.id === 'ghy') return { ...s, status: 'active', delay: 12, delayFormatted: '+12 mins', predictedArrival: '02:27 AM', predictedDeparture: '02:37 AM' };
          if (s.id === 'nhln') return { ...s, delay: 12, delayFormatted: '+12 mins', predictedArrival: '07:22 AM' };
          return s;
        });
      } else if (nextStep === 3) {
        // Approaching Naharlagun
        const t = getCorridorTelemetryAtDistance(10460, newStations, 11300);
        newTelemetry = { ...trainData, ...t, currentSpeed: 80, currentDelay: 10, currentDelayFormatted: '+10 mins', signalStatus: 'Amber (Approach Control)', nextStationETA: '07:20 AM', currentStation: 'Approaching Naharlagun (NHLN)', lastPassedStationCode: 'GHY', nextStation: 'Naharlagun (NHLN)', nextStationCode: 'NHLN' };
        newStations  = newStations.map(s => {
          if (s.id === 'ghy') return { ...s, status: 'departed' };
          if (s.id === 'nhln') return { ...s, status: 'active', delay: 10, delayFormatted: '+10 mins', predictedArrival: '07:20 AM', predictedDeparture: '07:25 AM' };
          if (s.id === 'dmv') return { ...s, delay: 10, delayFormatted: '+10 mins', predictedArrival: '11:30 AM' };
          return s;
        });
      } else if (nextStep === 4) {
        // Approaching Dimapur
        const t = getCorridorTelemetryAtDistance(10720, newStations, 11300);
        newTelemetry = { ...trainData, ...t, currentSpeed: 102, currentDelay: 8, currentDelayFormatted: '+8 mins', signalStatus: 'Green (Clear to Terminus)', nextStationETA: '11:28 AM', currentStation: 'Approaching Dimapur (DMV)', lastPassedStationCode: 'NHLN', nextStation: 'Dimapur (DMV)', nextStationCode: 'DMV' };
        newStations  = newStations.map(s => {
          if (s.id === 'nhln') return { ...s, status: 'departed' };
          if (s.id === 'dmv') return { ...s, status: 'active', delay: 8, delayFormatted: '+8 mins', predictedArrival: '11:28 AM', predictedDeparture: '11:33 AM' };
          if (s.id === 'agtl') return { ...s, delay: 8, delayFormatted: '+8 mins', predictedArrival: '08:23 PM' };
          return s;
        });
      } else if (nextStep === 5) {
        // Arrived at Agartala
        const t = getCorridorTelemetryAtDistance(11300, newStations, 11300);
        newTelemetry = { ...trainData, ...t, currentSpeed: 0, currentDelay: 5, currentDelayFormatted: '+5 mins', signalStatus: 'Platform 3 Berthing Complete', nextStationETA: 'Arrived (Terminus)', currentStation: 'Arrived at Agartala (AGTL)', lastPassedStationCode: 'DMV', nextStation: 'TerminusReached', nextStationCode: 'AGTL' };
        newStations  = newStations.map(s => {
          if (s.id === 'dmv') return { ...s, status: 'departed' };
          if (s.id === 'agtl') return { ...s, status: 'active', delay: 5, delayFormatted: '+5 mins', predictedArrival: '08:20 PM' };
          return s;
        });
      } else {
        newTelemetry = MOCK_TRAIN_DATA;
        newStations  = MOCK_STATIONS;
        newSpeedHist = MOCK_SPEED_HISTORY;
      }

      setTrainData(newTelemetry);
      setStations(newStations);
      setSpeedHistory(newSpeedHist);
      updatePrediction(newTelemetry, currentWeatherId);
      return nextStep;
    });
  }, [trainData, stations, speedHistory, currentWeatherId, updatePrediction]);

  const handleApplyScenario = (scenario) => {
    setAppliedScenario(scenario);
    setTrainData(prev => ({
      ...prev,
      currentSpeed:          scenario.speed,
      currentDelay:          scenario.delay,
      currentDelayFormatted: scenario.delay === 0 ? 'On Time' : `+${scenario.delay} mins`,
      signalStatus:          scenario.cautionOrder ? 'Amber (Caution Order 40 km/h)' : 'Green (Adjusted Dispatch)'
    }));
    setStations(prev => prev.map(s => s.type === 'destination'
      ? { ...s, delay: scenario.delay, delayFormatted: `+${scenario.delay} mins`, predictedArrival: scenario.eta }
      : s
    ));
    setAiPrediction(prev => ({
      ...prev,
      eta:           scenario.eta,
      expectedDelay: scenario.delay,
      delayTrend:    scenario.delay < prev.expectedDelay ? 'improving' : scenario.delay > prev.expectedDelay ? 'worsening' : 'stable',
      reason:        scenario.reason || 'Dispatch speed adjusted via What-If operational decision.'
    }));
  };

  const handleResetScenario  = () => { setAppliedScenario(null); handleSimulatePredictionUpdate(0); };
  const handleWeatherChange  = (wId) => { setCurrentWeatherId(wId); updatePrediction(trainData, wId); };

  /* Admin callbacks */
  const handleAdminUpdateTrain    = (patch) => setTrainData(prev => ({ ...prev, ...patch }));
  const handleAdminUpdateStations = (updated) => {
    setStations(prev => prev.map(s => {
      const match = updated.find(u => u.id === s.id);
      return match ? { ...s, ...match } : s;
    }));
  };
  const handleAdminUpdateFares = (newFares) => {
    setStationPairFares(newFares);
  };

  /* Auto-simulation */
  useEffect(() => {
    let iv = null;
    if (isAutoSimulating) iv = setInterval(() => handleSimulatePredictionUpdate(), 4500);
    return () => { if (iv) clearInterval(iv); };
  }, [isAutoSimulating, handleSimulatePredictionUpdate]);

  /* ── Admin guard ── */
  if (showAdmin && !isAdminLoggedIn) {
    return <AdminLogin onLogin={(ok) => { if (ok) setIsAdminLoggedIn(true); else setShowAdmin(false); }} />;
  }
  if (showAdmin && isAdminLoggedIn) {
    return (
      <AdminPanel
        trainData={trainData}
        stations={stations}
        stationPairFares={stationPairFares}
        onUpdateTrain={handleAdminUpdateTrain}
        onUpdateStations={handleAdminUpdateStations}
        onUpdateFares={handleAdminUpdateFares}
        onLogout={() => { setShowAdmin(false); setIsAdminLoggedIn(false); }}
      />
    );
  }

  /* ── Telemetry card sub-components ── */
  const TCard = ({ children, cls = '' }) => (
    <div className={`${CARD} ${CARD_BG} ${CARD_HVR} p-4 flex flex-col justify-between ${cls}`}>{children}</div>
  );
  const CardLabel = ({ children, icon: Icon, iconColor = '#c8a060' }) => (
    <div className="flex items-center justify-between" style={{ color: '#b8956a', fontSize: '0.625rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
      <span>{children}</span>
      {Icon && <Icon className="w-4 h-4" style={{ color: iconColor }} />}
    </div>
  );

  /* ── Tab definitions ── */
  const TABS = [
    { id: 'dashboard', label: 'Dashboard',    icon: LayoutDashboard },
    { id: 'whatif',    label: 'What-If',      icon: Sliders },
    { id: 'analytics', label: 'Analytics',    icon: BarChart2 },
    { id: 'timetable', label: 'Timetable',    icon: Calendar },
  ];

  /* ─────────────────────────────────────────────────────────────────── */
  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#0e0806', color: '#f5e6d3', fontFamily: 'Inter, sans-serif' }}>

      {/* ══════════ HEADER ══════════ */}
      <header className="sticky top-0 z-50 px-4 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4"
        style={{ background: 'rgba(14,8,6,0.97)', borderBottom: '1px solid rgba(200,160,96,0.15)', backdropFilter: 'blur(16px)', boxShadow: '0 4px 24px rgba(0,0,0,0.5)' }}>

        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl p-0.5"
            style={{ background: 'linear-gradient(135deg, #5c3a1e, #c8a060)', boxShadow: '0 0 20px rgba(200,160,96,0.25)' }}>
            <div className="w-full h-full rounded-[10px] flex items-center justify-center" style={{ background: '#0e0806' }}>
              <Train className="w-5 h-5" style={{ color: '#c8a060' }} />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold tracking-tight"
                style={{ color: '#f5e6d3', fontFamily: 'Playfair Display, serif' }}>
                RailPulse
              </h1>
              <span className="hidden sm:inline-flex px-2 py-0.5 text-[10px] font-extrabold rounded-md font-mono"
                style={{ background: 'rgba(200,160,96,0.12)', color: '#c8a060', border: '1px solid rgba(200,160,96,0.3)' }}>
                LIVE
              </span>
            </div>
            <p className="text-xs" style={{ color: '#b8956a' }}>
              “Know Your Journey. Before It Moves.”
            </p>
          </div>
        </div>

        {/* Right controls */}
        <div className="flex flex-wrap items-center gap-2.5 text-xs">

          {/* Tab nav */}
          <div className="hidden lg:flex items-center p-0.5 rounded-xl"
            style={{ background: 'rgba(14,8,6,0.8)', border: '1px solid rgba(200,160,96,0.15)' }}>
            {TABS.map(tab => {
              const Icon   = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button key={tab.id}
                  id={`tab-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer"
                  style={{
                    background: active ? 'linear-gradient(135deg, #5c3a1e, #3d2314)' : 'transparent',
                    color:      active ? '#c8a060' : '#b8956a',
                    border:     active ? '1px solid rgba(200,160,96,0.3)' : '1px solid transparent'
                  }}>
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Mobile tab select */}
          <div className="flex lg:hidden">
            <select
              value={activeTab}
              onChange={e => setActiveTab(e.target.value)}
              className="px-3 py-1.5 rounded-lg text-sm font-semibold focus:outline-none cursor-pointer"
              style={{ background: 'rgba(44,26,14,0.9)', border: '1px solid rgba(200,160,96,0.25)', color: '#c8a060', fontFamily: 'Inter, sans-serif' }}>
              {TABS.map(t => <option key={t.id} value={t.id} style={{ background: '#2c1a0e', color: '#f5e6d3' }}>{t.label}</option>)}
            </select>
          </div>

          {/* Simulate next step */}
          <button onClick={() => handleSimulatePredictionUpdate()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all active:scale-95 cursor-pointer"
            style={{ background: 'rgba(44,26,14,0.8)', border: '1px solid rgba(200,160,96,0.2)', color: '#b8956a' }}>
            <Sparkles className="w-3.5 h-3.5" style={{ color: '#c8a060' }} />
            <span className="hidden sm:inline">Simulate Next</span>
          </button>

          {/* Auto-sim toggle */}
          <button onClick={() => setIsAutoSimulating(!isAutoSimulating)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer"
            style={{
              background: isAutoSimulating ? 'rgba(52,211,153,0.1)' : 'rgba(14,8,6,0.8)',
              border:     isAutoSimulating ? '1px solid rgba(52,211,153,0.4)' : '1px solid rgba(200,160,96,0.15)',
              color:      isAutoSimulating ? '#6ee7b7' : '#b8956a'
            }}>
            {isAutoSimulating
              ? <><Pause className="w-3.5 h-3.5" /><span className="font-mono">LIVE: ON</span></>
              : <><Play  className="w-3.5 h-3.5" /><span className="font-mono">LIVE: IDLE</span></>}
          </button>

          {/* Live pulse */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg"
            style={{ background: 'rgba(14,8,6,0.8)', border: '1px solid rgba(200,160,96,0.15)' }}>
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ background: '#34d399' }} />
              <span className="relative inline-flex rounded-full h-2 w-2" style={{ background: '#34d399' }} />
            </span>
            <span className="font-bold font-mono text-[11px]" style={{ color: '#f5e6d3' }}>TELEMETRY LIVE</span>
          </div>

          {/* Admin */}
          <button onClick={() => setShowAdmin(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer"
            style={{ background: 'rgba(200,160,96,0.1)', border: '1px solid rgba(200,160,96,0.25)', color: '#c8a060' }}>
            <Shield className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Admin</span>
          </button>
        </div>
      </header>

      {/* ══════════ MAIN ══════════ */}
      <main className="flex-1 p-4 lg:p-6 max-w-[1700px] w-full mx-auto flex flex-col gap-6">

        {/* API error banner */}
        {apiError && (
          <ErrorState title="Microservice Fallback Active" message={apiError}
            onRetry={() => updatePrediction(trainData, currentWeatherId)} />
        )}

        {/* ══ DASHBOARD TAB ══ */}
        {activeTab === 'dashboard' && (
          <>
            {/* Telemetry Banner */}
            <section className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">

              {/* Train identity */}
              <TCard cls="col-span-2 sm:col-span-1">
                <CardLabel>Active Train</CardLabel>
                <div className="mt-2.5">
                  <h4 className="text-sm font-extrabold truncate mb-1"
                    style={{ color: '#f5e6d3', fontFamily: 'Playfair Display, serif' }}>
                    {trainData.trainName}
                  </h4>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold"
                      style={{ background: 'rgba(200,160,96,0.15)', color: '#c8a060', border: '1px solid rgba(200,160,96,0.25)' }}>
                      #{trainData.trainNumber}
                    </span>
                    <p className="text-xs font-mono" style={{ color: '#b8956a' }}>
                      {trainData.originCode} → {trainData.destinationCode}
                    </p>
                  </div>
                </div>
              </TCard>

              {/* Speed */}
              <TCard>
                <CardLabel icon={Gauge}>Current Velocity</CardLabel>
                <div className="mt-2.5 flex items-baseline gap-1.5">
                  <span className="text-2xl sm:text-3xl font-black font-mono" style={{ color: '#f5e6d3' }}>
                    {trainData.currentSpeed}
                  </span>
                  <span className="text-xs font-bold" style={{ color: '#b8956a' }}>{trainData.speedUnit}</span>
                </div>
              </TCard>

              {/* Delay */}
              <TCard>
                <CardLabel icon={Clock} iconColor="#e8b84b">Active Delay</CardLabel>
                <div className="mt-2.5 flex items-baseline gap-2">
                  <span className="text-2xl sm:text-3xl font-black font-mono" style={{ color: '#e8b84b' }}>
                    {trainData.currentDelayFormatted}
                  </span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded"
                    style={trainData.currentDelay <= 5
                      ? { background: 'rgba(52,211,153,0.15)', color: '#6ee7b7' }
                      : { background: 'rgba(232,184,75,0.15)', color: '#e8b84b' }}>
                    {trainData.currentDelay <= 5 ? 'Minor' : 'Moderate'}
                  </span>
                </div>
              </TCard>

              {/* Next station ETA */}
              <TCard>
                <CardLabel icon={Navigation}>Next Station ETA</CardLabel>
                <div className="mt-2.5">
                  <span className="text-sm font-bold block" style={{ color: '#f5e6d3' }}>
                    {trainData.nextStationCode}
                  </span>
                  <p className="text-xs font-mono font-bold" style={{ color: '#e8b84b' }}>
                    {trainData.nextStationETA}
                  </p>
                </div>
              </TCard>

              {/* Route progress */}
              <TCard cls="col-span-2 sm:col-span-2 lg:col-span-1">
                <div className="flex items-center justify-between"
                  style={{ color: '#b8956a', fontSize: '0.625rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                  <span>Route Progress</span>
                  <span className="font-mono font-bold" style={{ color: '#c8a060' }}>{trainData.progressPercentage}%</span>
                </div>
                <div className="mt-2.5 space-y-1.5">
                  <div className="w-full h-2 rounded-full overflow-hidden" style={{ background: '#2c1a0e' }}>
                    <div className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${trainData.progressPercentage}%`, background: 'linear-gradient(90deg, #5c3a1e, #c8a060, #e8b84b)' }} />
                  </div>
                  <div className="flex justify-between text-[10px] font-mono" style={{ color: '#b8956a' }}>
                    <span>{trainData.completedDistanceKm} km</span>
                    <span>{trainData.totalDistanceKm} km</span>
                  </div>
                </div>
              </TCard>
            </section>

            {/* AI Prediction */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-7 xl:col-span-8 flex flex-col">
                <PredictionCard prediction={aiPrediction} trainData={trainData} className="h-full" />
              </div>
              <div className="lg:col-span-5 xl:col-span-4 flex flex-col">
                <PredictionFactors factors={aiPrediction.factors} className="h-full" />
              </div>
            </section>

            {/* Route Timeline */}
            <section>
              <RouteTimeline stations={stations.filter(s => s.scheduledArrival)} trainData={trainData}
                selectedStation={selectedStation} onStationClick={handleStationClick} />
            </section>

            {/* Map + sidebar */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 min-h-[620px]">
              <div className="lg:col-span-8 flex flex-col h-[580px] lg:h-[650px] rounded-2xl overflow-hidden shadow-2xl"
                style={{ border: '1px solid rgba(200,160,96,0.2)' }}>
                <RailwayMap stations={stations.filter(s => s.scheduledArrival)} trainData={trainData} routePath={RAIL_CORRIDOR_PATH}
                  onStationClick={handleStationClick} onTrainClick={handleTrainClick} className="w-full h-full" />
              </div>

              <div className="lg:col-span-4 flex flex-col gap-5">
                <WeatherCard currentWeatherId={currentWeatherId} onWeatherChange={handleWeatherChange} />
                <FareCard stationPairFares={stationPairFares} />

                {/* Mini corridor timetable */}
                <div className={`flex-1 ${CARD} ${CARD_BG} p-4 sm:p-5 flex flex-col`}>
                  <div className="flex items-center justify-between pb-3 mb-3"
                    style={{ borderBottom: '1px solid rgba(200,160,96,0.12)' }}>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4" style={{ color: '#c8a060' }} />
                      <h3 className="text-sm font-bold uppercase tracking-wider"
                        style={{ color: '#f5e6d3', fontFamily: 'Playfair Display, serif' }}>
                        Corridor Timetable
                      </h3>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full"
                      style={{ background: 'rgba(200,160,96,0.1)', color: '#b8956a' }}>
                      {stations.filter(s => s.scheduledArrival).length} Stops
                    </span>
                  </div>
                  <div className="flex-1 space-y-2 overflow-y-auto max-h-[240px] pr-1">
                    {stations.filter(s => s.scheduledArrival).map(stn => {
                      const isPassed = stn.status === 'departed';
                      const isNext   = stn.code === trainData.nextStationCode;
                      return (
                        <div key={stn.id} onClick={() => handleStationClick(stn)}
                          className="cursor-pointer p-2.5 rounded-xl border transition-all"
                          style={{
                            background: selectedStation?.id === stn.id ? 'rgba(200,160,96,0.12)' : isNext ? 'rgba(44,26,14,0.8)' : 'rgba(28,16,10,0.6)',
                            border:     selectedStation?.id === stn.id ? '1px solid rgba(200,160,96,0.5)' : isNext ? '1px solid rgba(200,160,96,0.35)' : '1px solid rgba(200,160,96,0.1)',
                            opacity:    isPassed && selectedStation?.id !== stn.id ? 0.7 : 1
                          }}>
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold" style={{ color: '#f5e6d3' }}>{stn.name}</span>
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                              style={stn.delay === 0
                                ? { background: 'rgba(52,211,153,0.15)', color: '#6ee7b7' }
                                : { background: 'rgba(232,184,75,0.15)', color: '#e8b84b' }}>
                              {stn.delayFormatted}
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-[11px] font-mono mt-1" style={{ color: '#b8956a' }}>
                            <span>Sched: {stn.scheduledArrival === 'Source' ? stn.scheduledDeparture : stn.scheduledArrival}</span>
                            <span className="font-bold" style={{ color: '#e8b84b' }}>
                              ETA: {stn.predictedArrival === 'Source' ? stn.predictedDeparture : stn.predictedArrival}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>
          </>
        )}

        {/* ══ WHAT-IF TAB ══ */}
        {activeTab === 'whatif' && (
          <section className="flex flex-col gap-6">
            {/* Page header */}
            <div className="flex items-center gap-3 pb-4" style={{ borderBottom: '1px solid rgba(200,160,96,0.12)' }}>
              <div className="p-2.5 rounded-xl" style={{ background: 'rgba(200,160,96,0.1)', border: '1px solid rgba(200,160,96,0.25)' }}>
                <Sliders className="w-5 h-5" style={{ color: '#c8a060' }} />
              </div>
              <div>
                <h2 className="text-xl font-bold" style={{ color: '#f5e6d3', fontFamily: 'Playfair Display, serif' }}>
                  What-If ETA Scenario Simulator
                </h2>
                <p className="text-sm" style={{ color: '#b8956a' }}>
                  Simulate dispatch decisions and see their predicted impact on arrival time
                </p>
              </div>
              {appliedScenario && (
                <span className="ml-auto px-3 py-1 rounded-full text-xs font-bold animate-pulse"
                  style={{ background: 'rgba(200,160,96,0.15)', color: '#c8a060', border: '1px solid rgba(200,160,96,0.35)' }}>
                  Scenario Active
                </span>
              )}
            </div>

            {/* Current telemetry snapshot */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Current Speed',   value: `${trainData.currentSpeed} km/h`,        color: '#f5e6d3' },
                { label: 'Active Delay',    value: trainData.currentDelayFormatted,          color: '#e8b84b' },
                { label: 'Distance Left',   value: `${trainData.totalDistanceKm - trainData.completedDistanceKm} km`, color: '#c8a060' },
                { label: 'AI ETA',          value: aiPrediction.eta,                         color: '#6ee7b7' }
              ].map(item => (
                <div key={item.label} className={`${CARD} ${CARD_BG} p-4`}>
                  <div className="text-[10px] font-semibold uppercase tracking-wider mb-1" style={{ color: '#b8956a' }}>
                    {item.label}
                  </div>
                  <div className="text-xl font-black font-mono" style={{ color: item.color }}>{item.value}</div>
                </div>
              ))}
            </div>

            <WhatIfSimulator
              currentTrainSpeed={trainData.currentSpeed}
              currentTrainDelay={trainData.currentDelay}
              distanceRemaining={trainData.totalDistanceKm - trainData.completedDistanceKm}
              trainId={trainData.trainNumber}
              onApplyScenario={handleApplyScenario}
              onResetScenario={handleResetScenario}
              appliedScenario={appliedScenario}
            />
          </section>
        )}

        {/* ══ ANALYTICS TAB ══ */}
        {activeTab === 'analytics' && (
          <section className="flex flex-col gap-6">
            {/* Page header */}
            <div className="flex items-center gap-3 pb-4" style={{ borderBottom: '1px solid rgba(200,160,96,0.12)' }}>
              <div className="p-2.5 rounded-xl" style={{ background: 'rgba(200,160,96,0.1)', border: '1px solid rgba(200,160,96,0.25)' }}>
                <BarChart2 className="w-5 h-5" style={{ color: '#c8a060' }} />
              </div>
              <div>
                <h2 className="text-xl font-bold" style={{ color: '#f5e6d3', fontFamily: 'Playfair Display, serif' }}>
                  Predictive Telemetry & Delay Analytics
                </h2>
                <p className="text-sm" style={{ color: '#b8956a' }}>
                  Speed profiles, ETA comparisons, and corridor delay breakdowns
                </p>
              </div>
            </div>

            <AnalyticsSection
              stations={stations}
              etaData={etaData}
              speedHistory={speedHistory}
              trainData={trainData}
              onSimulatePredictionUpdate={handleSimulatePredictionUpdate}
              isAutoSimulating={isAutoSimulating}
              onToggleAutoSimulate={() => setIsAutoSimulating(!isAutoSimulating)}
            />
          </section>
        )}

        {/* ══ TIMETABLE TAB ══ */}
        {activeTab === 'timetable' && (
          <section className="flex flex-col gap-6">
            {/* Page header */}
            <div className="flex items-center gap-3 pb-4" style={{ borderBottom: '1px solid rgba(200,160,96,0.12)' }}>
              <div className="p-2.5 rounded-xl" style={{ background: 'rgba(200,160,96,0.1)', border: '1px solid rgba(200,160,96,0.25)' }}>
                <Calendar className="w-5 h-5" style={{ color: '#c8a060' }} />
              </div>
              <div>
                <h2 className="text-xl font-bold" style={{ color: '#f5e6d3', fontFamily: 'Playfair Display, serif' }}>
                  Full Station Timetable
                </h2>
                <p className="text-sm" style={{ color: '#b8956a' }}>
                  Station-wise scheduled vs predicted arrival, departure and delay variance
                </p>
              </div>
            </div>

            {/* Route timeline mini */}
            <RouteTimeline stations={stations.filter(s => s.scheduledArrival)} trainData={trainData}
              selectedStation={selectedStation} onStationClick={handleStationClick} />

            {/* Full timetable */}
            <StationTable stations={stations.filter(s => s.scheduledArrival)} trainData={trainData}
              selectedStation={selectedStation} onStationClick={handleStationClick} />

            {/* Fare info on timetable */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <FareCard stationPairFares={stationPairFares} />
              <WeatherCard currentWeatherId={currentWeatherId} onWeatherChange={handleWeatherChange} />
            </div>
          </section>
        )}

      </main>

      {/* ══════════ FOOTER ══════════ */}
      <footer className="px-4 py-4 text-xs flex flex-wrap items-center justify-between gap-3 max-w-[1700px] w-full mx-auto"
        style={{ borderTop: '1px solid rgba(200,160,96,0.12)', color: '#5c3a1e' }}>
        <div className="flex items-center gap-2">
          <Coffee className="w-3.5 h-3.5" style={{ color: '#c8a060' }} />
          <span style={{ color: '#b8956a' }}>RailPulse</span>
          <span style={{ color: '#3d2314' }}>•</span>
          <span style={{ color: '#c8a060' }}>Northern Railway — Delhi Division</span>
        </div>
        <div className="text-[11px] font-mono" style={{ color: '#5c3a1e' }}>
          React 19 · Leaflet · Recharts · Tailwind CSS
        </div>
      </footer>
    </div>
  );
}
