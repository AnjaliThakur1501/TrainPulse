import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, ZoomControl, useMap } from 'react-leaflet';
import L from 'leaflet';
import StationMarker from './StationMarker';
import TrainMarker from './TrainMarker';
import RouteLine from './RouteLine';
import {
  MOCK_STATIONS,
  MOCK_TRAIN_DATA,
  RAIL_CORRIDOR_PATH,
  MAP_TILE_PROVIDERS
} from '../../data/mockRoute';
import { Maximize2, Train, Layers, Radio, Navigation, Info } from 'lucide-react';

function MapController({ centerOnTrain, trainCoords, selectedTargetCoords }) {
  const map = useMap();
  useEffect(() => {
    if (selectedTargetCoords) map.flyTo(selectedTargetCoords, 13, { duration: 1.2, easeLinearity: 0.25 });
  }, [selectedTargetCoords, map]);
  useEffect(() => {
    if (centerOnTrain && trainCoords) map.flyTo(trainCoords, 12, { duration: 1.2, easeLinearity: 0.25 });
  }, [centerOnTrain, trainCoords, map]);
  return null;
}

const GLASS = {
  background: 'rgba(14,8,6,0.92)',
  border: '1px solid rgba(200,160,96,0.25)',
  backdropFilter: 'blur(16px)',
  WebkitBackdropFilter: 'blur(16px)',
  borderRadius: '0.75rem',
  boxShadow: '0 8px 32px rgba(0,0,0,0.5)'
};

export default function RailwayMap({
  stations      = MOCK_STATIONS,
  trainData     = MOCK_TRAIN_DATA,
  routePath     = RAIL_CORRIDOR_PATH,
  initialCenter = [29.6857, 76.9905],
  initialZoom   = 8,
  height        = '100%',
  className     = '',
  onStationClick,
  onTrainClick
}) {
  const [activeTileKey,     setActiveTileKey]     = useState('dark');
  const [selectedStation,   setSelectedStation]   = useState(null);
  const [triggerTrainFocus, setTriggerTrainFocus] = useState(0);
  const [targetCoords,      setTargetCoords]      = useState(null);
  const [showLegend,        setShowLegend]        = useState(true);

  const routeBounds = L.latLngBounds(routePath);

  const handleStationSelect = (stn) => {
    setSelectedStation(stn);
    setTargetCoords(stn.coordinates);
    if (onStationClick) onStationClick(stn);
  };
  const handleTrainSelect = (train) => {
    setTargetCoords(train.currentCoordinates);
    if (onTrainClick) onTrainClick(train);
  };
  const handleFitRoute = () => {
    setTargetCoords(null);
    setTriggerTrainFocus(0);
    const el = document.querySelector('.leaflet-container');
    if (el && el._leaflet_map) el._leaflet_map.fitBounds(routeBounds, { padding: [40, 40] });
  };
  const handleFocusTrain = () => {
    setTargetCoords(trainData.currentCoordinates);
    setTriggerTrainFocus(prev => prev + 1);
  };

  const currentTile        = MAP_TILE_PROVIDERS[activeTileKey] || MAP_TILE_PROVIDERS.dark;
  const completedFraction  = Math.max(0, Math.min(1, (trainData.completedDistanceKm || 0) / (trainData.totalDistanceKm || 266)));
  const splitIndex         = Math.max(1, Math.min(routePath.length - 1, Math.round(completedFraction * (routePath.length - 1))));
  const completedCoords    = [...routePath.slice(0, splitIndex), trainData.currentCoordinates || routePath[splitIndex]];
  const remainingCoords    = [trainData.currentCoordinates || routePath[splitIndex], ...routePath.slice(splitIndex + 1)];

  return (
    <div className={`relative w-full overflow-hidden rounded-2xl flex flex-col ${className}`}
      style={{ height, border: '1px solid rgba(200,160,96,0.2)', background: '#0e0806', boxShadow: '0 8px 48px rgba(0,0,0,0.6)' }}>

      {/* ── Top Floating HUD ── */}
      <div className="absolute top-4 left-4 right-4 z-[1000] pointer-events-none flex flex-wrap items-center justify-between gap-3">

        {/* Corridor badge */}
        <div className="pointer-events-auto flex items-center gap-3 px-4 py-2.5" style={GLASS}>
          <div className="w-9 h-9 rounded-lg flex items-center justify-center"
            style={{ background: 'rgba(200,160,96,0.12)', border: '1px solid rgba(200,160,96,0.3)' }}>
            <Train className="w-5 h-5" style={{ color: '#c8a060' }} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold tracking-wide" style={{ color: '#f5e6d3', fontFamily: 'Playfair Display, serif' }}>
                {trainData.originCode} <span style={{ color: '#c8a060' }}>→</span> {trainData.destinationCode} Corridor
              </h2>
              <span className="flex items-center gap-1 text-[11px] font-extrabold px-2 py-0.5 rounded-full"
                style={{ background: 'rgba(52,211,153,0.15)', color: '#6ee7b7', border: '1px solid rgba(52,211,153,0.35)' }}>
                <Radio className="w-2.5 h-2.5 animate-pulse" style={{ color: '#6ee7b7' }} /> LIVE
              </span>
            </div>
            <p className="text-xs font-mono" style={{ color: '#b8956a' }}>
              Train #{trainData.trainNumber} · {trainData.trainName}
            </p>
          </div>
        </div>

        {/* Controls HUD */}
        <div className="pointer-events-auto flex items-center gap-2 p-1.5" style={GLASS}>
          {/* Layer selector */}
          <div className="flex items-center p-0.5 rounded-lg"
            style={{ background: 'rgba(14,8,6,0.8)', border: '1px solid rgba(200,160,96,0.12)' }}>
            {[['dark', 'Dark'], ['osm', 'OSM'], ['voyager', 'Light']].map(([key, label]) => (
              <button key={key} onClick={() => setActiveTileKey(key)}
                className="px-2.5 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer"
                style={activeTileKey === key
                  ? { background: 'linear-gradient(135deg, #5c3a1e, #c8a060)', color: '#0e0806' }
                  : { color: '#b8956a' }}>
                {label}
              </button>
            ))}
          </div>

          <div style={{ width: '1px', height: '20px', background: 'rgba(200,160,96,0.2)' }} />

          <button onClick={handleFocusTrain}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all active:scale-95 cursor-pointer"
            style={{ background: 'rgba(200,160,96,0.15)', border: '1px solid rgba(200,160,96,0.35)', color: '#c8a060' }}>
            <Navigation className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Track Train</span>
          </button>

          <button onClick={handleFitRoute}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-all active:scale-95 cursor-pointer"
            style={{ background: 'rgba(44,26,14,0.8)', border: '1px solid rgba(200,160,96,0.15)', color: '#b8956a' }}>
            <Maximize2 className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Full Route</span>
          </button>

          <button onClick={() => setShowLegend(!showLegend)}
            className="p-1.5 rounded-lg border transition-all cursor-pointer"
            style={showLegend
              ? { background: 'rgba(200,160,96,0.15)', border: '1px solid rgba(200,160,96,0.4)', color: '#c8a060' }
              : { background: 'rgba(44,26,14,0.6)', border: '1px solid rgba(200,160,96,0.1)', color: '#b8956a' }}>
            <Info className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ── Map ── */}
      <div className="relative flex-1 w-full h-full min-h-[420px]">
        <MapContainer center={initialCenter} zoom={initialZoom} zoomControl={false}
          scrollWheelZoom={true} className="w-full h-full"
          bounds={routeBounds} boundsOptions={{ padding: [50, 50] }}>
          <TileLayer key={activeTileKey} url={currentTile.url} attribution={currentTile.attribution}
            subdomains={currentTile.subdomains} maxZoom={currentTile.maxZoom} />
          <ZoomControl position="bottomright" />
          <RouteLine pathCoordinates={routePath} completedCoordinates={completedCoords} remainingCoordinates={remainingCoords} />
          {stations.map(stn => (
            <StationMarker key={stn.id} station={stn} isSelected={selectedStation?.id === stn.id} onSelect={handleStationSelect} />
          ))}
          {trainData && <TrainMarker train={trainData} onSelect={handleTrainSelect} />}
          <MapController bounds={routeBounds} centerOnTrain={triggerTrainFocus > 0}
            trainCoords={trainData.currentCoordinates} selectedTargetCoords={targetCoords} />
        </MapContainer>

        {/* ── Legend ── */}
        {showLegend && (
          <div className="absolute bottom-4 left-4 z-[1000] p-3 text-xs space-y-2 max-w-xs" style={GLASS}>
            <div className="flex items-center justify-between font-bold pb-1.5"
              style={{ color: '#d4b07a', borderBottom: '1px solid rgba(200,160,96,0.12)' }}>
              <span className="flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" style={{ color: '#c8a060' }} /> Map Legend
              </span>
              <span className="text-[10px] font-mono" style={{ color: '#5c3a1e' }}>NR-DLI-CDG</span>
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[11px]" style={{ color: '#d4b07a' }}>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full border-2 inline-block shrink-0"
                  style={{ borderColor: '#6ee7b7', background: '#0e0806' }} />
                <span>Origin (NDLS)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full border-2 inline-block shrink-0"
                  style={{ borderColor: '#f472b6', background: '#0e0806' }} />
                <span>Terminus (CDG)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full border-2 inline-block shrink-0"
                  style={{ borderColor: '#c8a060', background: '#0e0806' }} />
                <span>Junction / Stn</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-md inline-block shrink-0 shadow-sm"
                  style={{ background: '#c8a060', border: '1px solid #e8b84b' }} />
                <span>Active Train</span>
              </div>
            </div>

            <div className="pt-1.5 flex items-center justify-between text-[10px]"
              style={{ borderTop: '1px solid rgba(200,160,96,0.1)', color: '#5c3a1e' }}>
              <span className="flex items-center gap-1">
                <span className="w-4 h-1 rounded-full inline-block" style={{ background: '#c8a060' }} />
                Railway Track
              </span>
              <span>No API Key · OSM</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
