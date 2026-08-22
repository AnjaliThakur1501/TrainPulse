const API_URL = 'http://localhost:5000/api';

function getHeaders() {
  const token = localStorage.getItem('railpulse_token');
  const headers = {
    'Content-Type': 'application/json'
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

let cachedStations = [];
let cachedTrains = [];

export async function initServices() {
  try {
    const stationsRes = await fetch(`${API_URL}/stations`);
    const stationsData = await stationsRes.json();
    cachedStations = stationsData.data || [];

    const trainsRes = await fetch(`${API_URL}/trains`);
    const trainsData = await trainsRes.json();
    cachedTrains = trainsData.data || [];
  } catch (err) {
    console.error('Failed to initialize local services cache from backend:', err);
  }
}

const mapStation = (s) => ({
  code: s.stationCode,
  name: s.stationName,
  city: s.city || '',
  state: s.state || '',
  latitude: s.latitude,
  longitude: s.longitude,
  platforms: s.platforms || 1,
  id: s._id
});

const mapTrain = (t, routeData = []) => {
  return {
    id: t._id,
    name: t.trainName,
    number: t.trainNumber,
    type: t.trainType || 'Express',
    from: {
      code: t.sourceStation?.stationCode || '',
      name: t.sourceStation?.stationName || '',
      departure: t.scheduledDeparture || ''
    },
    to: {
      code: t.destinationStation?.stationCode || '',
      name: t.destinationStation?.stationName || '',
      arrival: t.scheduledArrival || ''
    },
    duration: `${Math.round((t.totalDistance || 1000) / (t.averageSpeed || 50))}h`,
    daysOfRun: (t.runningDays || []).map(day => day.substring(0, 3)),
    classes: [
      { code: "1A", name: "First AC", price: Math.round(t.totalDistance * 3) || 3000, available: 12 },
      { code: "2A", name: "Second AC", price: Math.round(t.totalDistance * 1.8) || 1800, available: 42 },
      { code: "3A", name: "Third AC", price: Math.round(t.totalDistance * 1.2) || 1200, available: 78 },
      { code: "SL", name: "Sleeper", price: Math.round(t.totalDistance * 0.5) || 500, available: 150 }
    ],
    pantryAvailable: true,
    status: t.status === 'RUNNING' ? 'On Time' : (t.status || 'On Time'),
    route: routeData.map(stop => ({
      station: stop.stationName || '',
      code: stop.stationCode || '',
      arrival: stop.scheduledArrival || '',
      departure: stop.scheduledDeparture || '',
      day: stop.day || 1,
      distance: stop.distanceFromSource || 0,
      halt: stop.haltDuration ? `${stop.haltDuration} min` : '2 min'
    }))
  };
};

export function getAllStations() {
  return cachedStations.map(mapStation);
}

export function searchStations(query) {
  if (!query) return [];
  const q = query.toLowerCase();
  return cachedStations
    .map(mapStation)
    .filter(s =>
      s.name.toLowerCase().includes(q) ||
      s.code.toLowerCase().includes(q) ||
      s.city.toLowerCase().includes(q)
    );
}

export async function searchTrains(fromCode, toCode, date) {
  let url = `${API_URL}/trains?source=${fromCode}&destination=${toCode}`;
  if (date) {
    url += `&journeyDate=${date}`;
  }
  const res = await fetch(url);
  const resData = await res.json();
  const trains = resData.data || [];
  return trains.map(t => mapTrain(t, []));
}

export async function getTrainById(trainId) {
  const [trainRes, routeRes] = await Promise.all([
    fetch(`${API_URL}/trains/${trainId}`).then(r => r.json()),
    fetch(`${API_URL}/trains/${trainId}/route`).then(r => r.json())
  ]);
  if (!trainRes.success) return null;
  return mapTrain(trainRes.data, routeRes.data || []);
}

export function getAllTrains() {
  return cachedTrains.map(t => mapTrain(t, []));
}

export async function getTrainStatus(trainId) {
  const res = await fetch(`${API_URL}/trains/${trainId}/status`);
  const resData = await res.json();
  if (!resData.success) return null;
  
  const status = resData.data;
  return {
    trainId: status.trainId,
    status: status.status || 'On Time',
    lastUpdated: new Date(status.updatedAt || Date.now()).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
    currentStation: status.currentStation?.stationName || 'En Route',
    nextStation: status.nextStation?.stationName || 'Destination',
    delay: `${status.currentDelay || 0} min`,
    distanceCovered: status.distanceCovered || 0,
    remainingDistance: status.remainingDistance || 0,
    currentSpeed: status.currentSpeed || 0
  };
}

// Admin Activity Logging
export function getActivityHistory() {
  const saved = localStorage.getItem('railpulse_activity_log');
  return saved ? JSON.parse(saved) : [];
}

export function logActivity(message) {
  const history = getActivityHistory();
  const newLog = {
    id: Date.now(),
    timestamp: new Date().toLocaleString('en-IN'),
    message,
  };
  localStorage.setItem('railpulse_activity_log', JSON.stringify([newLog, ...history]));
}

// Admin Operations
export async function updateTrain(trainId, updatedFields) {
  try {
    const res = await fetch(`${API_URL}/admin/trains/${trainId}`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify(updatedFields)
    });
    const resData = await res.json();
    if (resData.success) {
      logActivity(`Modified details for train #${resData.data.trainNumber} (${resData.data.trainName}).`);
      await initServices(); // Refresh local caches
      return true;
    }
    alert(resData.message || 'Operation failed');
    return false;
  } catch (err) {
    console.error(err);
    return false;
  }
}

export async function updateStationTiming(trainId, stationCode, arrival, departure) {
  logActivity(`Updated timing for train ID ${trainId} at station ${stationCode} locally.`);
  return true;
}
