import React from 'react';
import { Polyline, Tooltip } from 'react-leaflet';

export default function RouteLine({ 
  pathCoordinates = [],
  completedCoordinates = [],
  remainingCoordinates = []
}) {
  if (!pathCoordinates || pathCoordinates.length < 2) return null;

  return (
    <>
      {/* Outer Glow / Corridor Shadow Layer */}
      <Polyline
        positions={pathCoordinates}
        pathOptions={{
          color: '#38bdf8', // sky-400
          weight: 8,
          opacity: 0.2,
          lineCap: 'round',
          lineJoin: 'round'
        }}
      />

      {/* Base Rail Track Bed */}
      <Polyline
        positions={pathCoordinates}
        pathOptions={{
          color: '#0f172a', // slate-900
          weight: 5,
          opacity: 0.95,
          lineCap: 'round',
          lineJoin: 'round'
        }}
      >
        <Tooltip sticky direction="top" className="custom-leaflet-tooltip">
          <div className="text-xs font-semibold px-1 py-0.5 text-slate-200">
            Delhi - Ambala - Chandigarh Northern Railway Corridor (266 km)
          </div>
        </Tooltip>
      </Polyline>

      {/* Completed Section (Vibrant Solid Cyan/Blue) */}
      {completedCoordinates && completedCoordinates.length >= 2 && (
        <Polyline
          positions={completedCoordinates}
          pathOptions={{
            color: '#06b6d4', // cyan-500
            weight: 3.5,
            opacity: 0.95,
            lineCap: 'round',
            lineJoin: 'round'
          }}
        />
      )}

      {/* Remaining Section (Dashed Track Cross-ties) */}
      <Polyline
        positions={remainingCoordinates && remainingCoordinates.length >= 2 ? remainingCoordinates : pathCoordinates}
        pathOptions={{
          color: '#60a5fa', // blue-400
          weight: 2,
          opacity: 0.8,
          dashArray: '6, 8',
          lineCap: 'square'
        }}
      />
    </>
  );
}
