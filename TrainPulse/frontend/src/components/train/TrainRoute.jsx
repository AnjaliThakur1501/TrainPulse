export default function TrainRoute({ route }) {
  if (!route || route.length === 0) return null;

  return (
    <div className="route-section">
      <h3>📍 Route & Schedule</h3>
      <div className="route-timeline">
        {route.map((stop, idx) => {
          const isFirst = idx === 0;
          const isLast = idx === route.length - 1;
          const stopClass = isFirst ? 'first' : isLast ? 'last' : '';

          return (
            <div key={stop.code + idx} className={`route-stop ${stopClass}`}>
              <div className="route-stop-time">
                {!isFirst && <span className="arr">{stop.arrival}</span>}
                {!isLast && <span className="dep">{stop.departure}</span>}
                {isFirst && <span className="dep" style={{ fontSize: '0.875rem' }}>{stop.departure}</span>}
                {isLast && <span className="arr" style={{ fontSize: '0.875rem' }}>{stop.arrival}</span>}
              </div>
              <div className="route-stop-dot"></div>
              <div className="route-stop-info">
                <span className="route-stop-station">{stop.station}</span>
                <span className="route-stop-code">{stop.code} · Day {stop.day}</span>
              </div>
              <div className="route-stop-distance">
                {stop.distance > 0 ? `${stop.distance} km` : 'Origin'}
              </div>
              <div className="route-stop-halt">
                {stop.halt !== '--' ? `Halt: ${stop.halt}` : ''}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
