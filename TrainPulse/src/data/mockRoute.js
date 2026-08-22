/**
 * Mock Route & Train Data for RailPulse
 * Countrywide Corridor connecting India's major State Capitals and UT Stations
 */

export const INDIAN_RAILWAY_FARES = {
  trainNumber: "12011",
  trainName: "Bharat Gaurav Express",
  corridor: "Srinagar (SINA) ↔ Agartala (AGTL) via All Major State Capitals & UTs",
  totalDistanceKm: 11300,
  classes: [
    {
      id: "EC",
      name: "Executive Chair Car",
      shortName: "EC",
      icon: "👑",
      color: "#c8a060",
      baseFare: 8450,
      tatkalFare: 9950,
      perKmRate: 3.87,
      description: "Premium reclining chairs, catering included",
      availability: "Available",
      features: ["AC", "Wide Seats", "Meals", "Priority Boarding"]
    },
    {
      id: "CC",
      name: "AC Chair Car",
      shortName: "CC",
      icon: "🪑",
      color: "#b87333",
      baseFare: 4150,
      tatkalFare: 4950,
      perKmRate: 1.80,
      description: "Air-conditioned chair car, 3+2 seating",
      availability: "Available",
      features: ["AC", "Reclining Seats", "Snacks"]
    },
    {
      id: "1A",
      name: "AC First Class",
      shortName: "1A",
      icon: "🌟",
      color: "#ffd700",
      baseFare: 14200,
      tatkalFare: 16900,
      perKmRate: 5.98,
      description: "Highest class, lockable cabins, 2+2 berths",
      availability: "Limited",
      features: ["AC", "Private Cabin", "Meals", "Bedding"]
    },
    {
      id: "2A",
      name: "AC 2-Tier",
      shortName: "2A",
      icon: "🛏️",
      color: "#a78bfa",
      baseFare: 9600,
      tatkalFare: 11100,
      perKmRate: 3.14,
      description: "4 berths per bay, curtained privacy",
      availability: "Available",
      features: ["AC", "Bedding", "4-Berth Bay"]
    },
    {
      id: "3A",
      name: "AC 3-Tier",
      shortName: "3A",
      icon: "💺",
      color: "#60a5fa",
      baseFare: 6850,
      tatkalFare: 7850,
      perKmRate: 2.22,
      description: "6 berths per bay, economical AC travel",
      availability: "Available",
      features: ["AC", "Bedding", "6-Berth Bay"]
    },
    {
      id: "SL",
      name: "Sleeper Class",
      shortName: "SL",
      icon: "😴",
      color: "#34d399",
      baseFare: 2880,
      tatkalFare: 3480,
      perKmRate: 0.79,
      description: "Non-AC sleeper, 8 berths per bay",
      availability: "Available",
      features: ["Non-AC", "8-Berth Bay"]
    },
    {
      id: "2S",
      name: "Second Sitting",
      shortName: "2S",
      icon: "🚃",
      color: "#94a3b8",
      baseFare: 1550,
      tatkalFare: 1980,
      perKmRate: 0.36,
      description: "Non-AC reserved seating",
      availability: "Always Available",
      features: ["Non-AC", "Sitting Only"]
    }
  ]
};

// Expanded list of stations matching State Capitals and Union Territories
export const MOCK_STATIONS = [
  {
    id: "sina",
    name: "Srinagar",
    code: "SINA",
    type: "origin",
    coordinates: [34.0152, 74.8872],
    distanceKm: 0,
    platform: "1",
    scheduledArrival: "Source",
    scheduledDeparture: "06:00 AM",
    predictedArrival: "Source",
    predictedDeparture: "06:00 AM",
    delay: 0,
    delayFormatted: "On Time",
    status: "departed",
    zone: "NR",
    division: "FZR"
  },
  {
    id: "sml",
    name: "Shimla",
    code: "SML",
    type: "intermediate",
    coordinates: [31.1033, 77.1722],
    distanceKm: 350,
    platform: "2",
    scheduledArrival: "11:30 AM",
    scheduledDeparture: "11:35 AM",
    predictedArrival: "11:30 AM",
    predictedDeparture: "11:35 AM",
    delay: 0,
    delayFormatted: "On Time",
    status: "departed",
    zone: "NR",
    division: "UMB"
  },
  {
    id: "cdg",
    name: "Chandigarh",
    code: "CDG",
    type: "junction",
    coordinates: [30.7025, 76.8214],
    distanceKm: 440,
    platform: "3",
    scheduledArrival: "01:20 PM",
    scheduledDeparture: "01:30 PM",
    predictedArrival: "01:22 PM",
    predictedDeparture: "01:32 PM",
    delay: 2,
    delayFormatted: "+2 mins",
    status: "departed",
    zone: "NR",
    division: "UMB"
  },
  {
    id: "ddn",
    name: "Dehradun",
    code: "DDN",
    type: "intermediate",
    coordinates: [30.3165, 78.0322],
    distanceKm: 610,
    platform: "1",
    scheduledArrival: "04:15 PM",
    scheduledDeparture: "04:20 PM",
    predictedArrival: "04:17 PM",
    predictedDeparture: "04:22 PM",
    delay: 2,
    delayFormatted: "+2 mins",
    status: "departed",
    zone: "NR",
    division: "MB"
  },
  {
    id: "ndls",
    name: "New Delhi",
    code: "NDLS",
    type: "junction",
    coordinates: [28.6431, 77.2197],
    distanceKm: 860,
    platform: "12",
    scheduledArrival: "08:10 PM",
    scheduledDeparture: "08:30 PM",
    predictedArrival: "08:15 PM",
    predictedDeparture: "08:35 PM",
    delay: 5,
    delayFormatted: "+5 mins",
    status: "departed",
    zone: "NR",
    division: "DLI"
  },
  {
    id: "jp",
    name: "Jaipur Junction",
    code: "JP",
    type: "junction",
    coordinates: [26.9196, 75.7878],
    distanceKm: 1170,
    platform: "2",
    scheduledArrival: "01:45 AM",
    scheduledDeparture: "01:55 AM",
    predictedArrival: "01:50 AM",
    predictedDeparture: "02:00 AM",
    delay: 5,
    delayFormatted: "+5 mins",
    status: "departed",
    zone: "NWR",
    division: "JP"
  },
  {
    id: "gnc",
    name: "Gandhinagar Capital",
    code: "GNC",
    type: "intermediate",
    coordinates: [23.2274, 72.6379],
    distanceKm: 1720,
    platform: "1",
    scheduledArrival: "09:30 AM",
    scheduledDeparture: "09:35 AM",
    predictedArrival: "09:35 AM",
    predictedDeparture: "09:40 AM",
    delay: 5,
    delayFormatted: "+5 mins",
    status: "departed",
    zone: "WR",
    division: "ADI"
  },
  {
    id: "vapi",
    name: "Vapi",
    code: "VAPI",
    type: "intermediate",
    coordinates: [20.3752, 72.9152],
    distanceKm: 2040,
    platform: "2",
    scheduledArrival: "01:40 PM",
    scheduledDeparture: "01:45 PM",
    predictedArrival: "01:48 PM",
    predictedDeparture: "01:53 PM",
    delay: 8,
    delayFormatted: "+8 mins",
    status: "departed",
    zone: "WR",
    division: "BCT"
  },
  {
    id: "csmt",
    name: "Chhatrapati Shivaji Maharaj Terminus",
    code: "CSMT",
    type: "junction",
    coordinates: [18.9400, 72.8353],
    distanceKm: 2210,
    platform: "18",
    scheduledArrival: "04:10 PM",
    scheduledDeparture: "04:30 PM",
    predictedArrival: "04:20 PM",
    predictedDeparture: "04:40 PM",
    delay: 10,
    delayFormatted: "+10 mins",
    status: "departed",
    zone: "CR",
    division: "BB"
  },
  {
    id: "mao",
    name: "Madgaon Junction",
    code: "MAO",
    type: "junction",
    coordinates: [15.2736, 73.9730],
    distanceKm: 2810,
    platform: "3",
    scheduledArrival: "11:50 PM",
    scheduledDeparture: "11:55 PM",
    predictedArrival: "12:05 AM",
    predictedDeparture: "12:10 AM",
    delay: 15,
    delayFormatted: "+15 mins",
    status: "departed",
    zone: "KR",
    division: "KAWR"
  },
  {
    id: "sbc",
    name: "KSR Bengaluru City",
    code: "SBC",
    type: "junction",
    coordinates: [12.9781, 77.5697],
    distanceKm: 3390,
    platform: "5",
    scheduledArrival: "08:15 AM",
    scheduledDeparture: "08:25 AM",
    predictedArrival: "08:30 AM",
    predictedDeparture: "08:40 AM",
    delay: 15,
    delayFormatted: "+15 mins",
    status: "departed",
    zone: "SWR",
    division: "SBC"
  },
  {
    id: "tvc",
    name: "Thiruvananthapuram Central",
    code: "TVC",
    type: "junction",
    coordinates: [8.4879, 76.9525],
    distanceKm: 4080,
    platform: "2",
    scheduledArrival: "05:40 PM",
    scheduledDeparture: "05:50 PM",
    predictedArrival: "05:58 PM",
    predictedDeparture: "06:08 PM",
    delay: 18,
    delayFormatted: "+18 mins",
    status: "departed",
    zone: "SR",
    division: "TVC"
  },
  {
    id: "pdy",
    name: "Puducherry",
    code: "PDY",
    type: "intermediate",
    coordinates: [11.9281, 79.8288],
    distanceKm: 4530,
    platform: "1",
    scheduledArrival: "11:20 PM",
    scheduledDeparture: "11:25 PM",
    predictedArrival: "11:40 PM",
    predictedDeparture: "11:45 PM",
    delay: 20,
    delayFormatted: "+20 mins",
    status: "departed",
    zone: "SR",
    division: "MAS"
  },
  {
    id: "mas",
    name: "Chennai Central",
    code: "MAS",
    type: "junction",
    coordinates: [13.0827, 80.2707],
    distanceKm: 4680,
    platform: "11",
    scheduledArrival: "01:30 AM",
    scheduledDeparture: "01:50 AM",
    predictedArrival: "01:48 AM",
    predictedDeparture: "02:08 AM",
    delay: 18,
    delayFormatted: "+18 mins",
    status: "departed",
    zone: "SR",
    division: "MAS"
  },
  {
    id: "bza",
    name: "Vijayawada Junction",
    code: "BZA",
    type: "junction",
    coordinates: [16.5186, 80.6202],
    distanceKm: 5110,
    platform: "4",
    scheduledArrival: "07:35 AM",
    scheduledDeparture: "07:45 AM",
    predictedArrival: "07:53 AM",
    predictedDeparture: "08:03 AM",
    delay: 18,
    delayFormatted: "+18 mins",
    status: "departed",
    zone: "SCR",
    division: "BZA"
  },
  {
    id: "hyb",
    name: "Hyderabad Deccan",
    code: "HYB",
    type: "junction",
    coordinates: [17.3916, 78.4678],
    distanceKm: 5430,
    platform: "6",
    scheduledArrival: "12:20 PM",
    scheduledDeparture: "12:35 PM",
    predictedArrival: "12:35 PM",
    predictedDeparture: "12:50 PM",
    delay: 15,
    delayFormatted: "+15 mins",
    status: "departed",
    zone: "SCR",
    division: "SC"
  },
  {
    id: "bpl",
    name: "Bhopal Junction",
    code: "BPL",
    type: "junction",
    coordinates: [23.2657, 77.4126],
    distanceKm: 6140,
    platform: "1",
    scheduledArrival: "10:15 PM",
    scheduledDeparture: "10:25 PM",
    predictedArrival: "10:27 PM",
    predictedDeparture: "10:37 PM",
    delay: 12,
    delayFormatted: "+12 mins",
    status: "departed",
    zone: "WCR",
    division: "BPL"
  },
  {
    id: "r",
    name: "Raipur Junction",
    code: "R",
    type: "junction",
    coordinates: [21.2514, 81.6296],
    distanceKm: 6760,
    platform: "3",
    scheduledArrival: "05:40 AM",
    scheduledDeparture: "05:45 AM",
    predictedArrival: "05:52 AM",
    predictedDeparture: "05:57 AM",
    delay: 12,
    delayFormatted: "+12 mins",
    status: "departed",
    zone: "SECR",
    division: "R"
  },
  {
    id: "rnc",
    name: "Ranchi Junction",
    code: "RNC",
    type: "junction",
    coordinates: [23.3486, 85.3283],
    distanceKm: 7380,
    platform: "2",
    scheduledArrival: "01:25 PM",
    scheduledDeparture: "01:35 PM",
    predictedArrival: "01:39 PM",
    predictedDeparture: "01:49 PM",
    delay: 14,
    delayFormatted: "+14 mins",
    status: "departed",
    zone: "SER",
    division: "RNC"
  },
  {
    id: "bbs",
    name: "Bhubaneswar",
    code: "BBS",
    type: "intermediate",
    coordinates: [20.2662, 85.8436],
    distanceKm: 7820,
    platform: "4",
    scheduledArrival: "07:15 PM",
    scheduledDeparture: "07:20 PM",
    predictedArrival: "07:29 PM",
    predictedDeparture: "07:34 PM",
    delay: 14,
    delayFormatted: "+14 mins",
    status: "departed",
    zone: "ECoR",
    division: "KUR"
  },
  {
    id: "hwh",
    name: "Howrah Junction",
    code: "HWH",
    type: "junction",
    coordinates: [22.5834, 88.3432],
    distanceKm: 8260,
    platform: "8",
    scheduledArrival: "11:30 PM",
    scheduledDeparture: "11:50 PM",
    predictedArrival: "11:44 PM",
    predictedDeparture: "12:04 AM",
    delay: 14,
    delayFormatted: "+14 mins",
    status: "departed",
    zone: "ER",
    division: "HWH"
  },
  {
    id: "pnbe",
    name: "Patna Junction",
    code: "PNBE",
    type: "junction",
    coordinates: [25.6022, 85.1376],
    distanceKm: 8810,
    platform: "4",
    scheduledArrival: "07:10 AM",
    scheduledDeparture: "07:20 AM",
    predictedArrival: "07:24 AM",
    predictedDeparture: "07:34 AM",
    delay: 14,
    delayFormatted: "+14 mins",
    status: "active",
    zone: "ECR",
    division: "DNR"
  },
  {
    id: "lko",
    name: "Lucknow Charbagh",
    code: "LKO",
    type: "junction",
    coordinates: [26.8315, 80.9238],
    distanceKm: 9130,
    platform: "5",
    scheduledArrival: "11:30 AM",
    scheduledDeparture: "11:40 AM",
    predictedArrival: "11:44 AM",
    predictedDeparture: "11:54 AM",
    delay: 14,
    delayFormatted: "+14 mins",
    status: "upcoming",
    zone: "NR",
    division: "LKO"
  },
  {
    id: "ghy",
    name: "Guwahati",
    code: "GHY",
    type: "junction",
    coordinates: [26.1822, 91.7525],
    distanceKm: 10130,
    platform: "2",
    scheduledArrival: "02:15 AM",
    scheduledDeparture: "02:25 AM",
    predictedArrival: "02:29 AM",
    predictedDeparture: "02:39 AM",
    delay: 14,
    delayFormatted: "+14 mins",
    status: "upcoming",
    zone: "NFR",
    division: "LMG"
  },
  {
    id: "nhln",
    name: "Naharlagun",
    code: "NHLN",
    type: "intermediate",
    coordinates: [27.1081, 93.7622],
    distanceKm: 10460,
    platform: "1",
    scheduledArrival: "07:10 AM",
    scheduledDeparture: "07:15 AM",
    predictedArrival: "07:24 AM",
    predictedDeparture: "07:29 AM",
    delay: 14,
    delayFormatted: "+14 mins",
    status: "upcoming",
    zone: "NFR",
    division: "RNY"
  },
  {
    id: "dmv",
    name: "Dimapur",
    code: "DMV",
    type: "intermediate",
    coordinates: [25.9041, 93.7225],
    distanceKm: 10720,
    platform: "2",
    scheduledArrival: "11:20 AM",
    scheduledDeparture: "11:25 AM",
    predictedArrival: "11:34 AM",
    predictedDeparture: "11:39 AM",
    delay: 14,
    delayFormatted: "+14 mins",
    status: "upcoming",
    zone: "NFR",
    division: "LMG"
  },
  {
    id: "agtl",
    name: "Agartala",
    code: "AGTL",
    type: "destination",
    coordinates: [23.8058, 91.2794],
    distanceKm: 11300,
    platform: "3",
    scheduledArrival: "08:15 PM",
    scheduledDeparture: "Terminates",
    predictedArrival: "08:29 PM",
    predictedDeparture: "Terminates",
    delay: 14,
    delayFormatted: "+14 mins",
    status: "upcoming",
    zone: "NFR",
    division: "LMG"
  }
];

// Fare generation helper for all station pairs based on distance
const generateFares = () => {
  const fares = {};
  for (let i = 0; i < MOCK_STATIONS.length; i++) {
    for (let j = i + 1; j < MOCK_STATIONS.length; j++) {
      const s1 = MOCK_STATIONS[i];
      const s2 = MOCK_STATIONS[j];
      const lat1 = s1.coordinates[0];
      const lon1 = s1.coordinates[1];
      const lat2 = s2.coordinates[0];
      const lon2 = s2.coordinates[1];
      
      // Simple Haversine calculation to get distance
      const dLat = (lat2 - lat1) * (Math.PI / 180);
      const dLon = (lon2 - lon1) * (Math.PI / 180);
      const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                Math.cos(lat1*(Math.PI/180)) * Math.cos(lat2*(Math.PI/180)) *
                Math.sin(dLon/2) * Math.sin(dLon/2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
      const dist = Math.round(6371 * c);

      fares[`${s1.code}-${s2.code}`] = {
        distanceKm: dist,
        EC: Math.round(dist * 3.8 + 150),
        CC: Math.round(dist * 1.8 + 80),
        "1A": Math.round(dist * 5.9 + 250),
        "2A": Math.round(dist * 3.1 + 180),
        "3A": Math.round(dist * 2.2 + 120),
        SL: Math.round(dist * 0.8 + 50),
        "2S": Math.round(dist * 0.35 + 30)
      };
    }
  }
  return fares;
};

export const STATION_PAIR_FARES = generateFares();

export function getFare(originCode, destCode, classId) {
  const key = `${originCode}-${destCode}`;
  const reverseKey = `${destCode}-${originCode}`;
  const fareData = STATION_PAIR_FARES[key] || STATION_PAIR_FARES[reverseKey];
  if (!fareData) return null;
  return {
    baseFare: fareData[classId] || 0,
    distanceKm: fareData.distanceKm,
    classInfo: INDIAN_RAILWAY_FARES.classes.find(c => c.id === classId)
  };
}

export const MOCK_TRAIN_DATA = {
  trainNumber: "12011",
  trainName: "Bharat Gaurav Express",
  trainType: "Express (Superfast)",
  locomotive: "WAP-7 #30482",
  currentSpeed: 92,
  speedUnit: "km/h",
  currentDelay: 14,
  currentDelayFormatted: "+14 mins",
  currentStation: "Passing Patna (PNBE)",
  lastPassedStationCode: "PNBE",
  nextStation: "Lucknow Charbagh (LKO)",
  nextStationCode: "LKO",
  nextStationETA: "11:44 AM",
  originStation: "Srinagar (SINA)",
  originCode: "SINA",
  destinationStation: "Agartala (AGTL)",
  destinationCode: "AGTL",
  currentCoordinates: [25.6022, 85.1376], // berthing at Patna
  heading: 140,
  totalDistanceKm: 11300,
  completedDistanceKm: 8810,
  progressPercentage: 78,
  status: "In Transit",
  statusColor: "amber",
  crowdFactor: "Normal",
  signalStatus: "Green (All Clear)",
  lastUpdated: "Just now (Live GPS Feed)"
};

// High-fidelity route path connecting the stations geographically
export const RAIL_CORRIDOR_PATH = MOCK_STATIONS.map(s => s.coordinates);

export const MOCK_SPEED_HISTORY = [
  { time: "06:00 AM", distanceKm: 0, speed: 0, speedLimit: 110, section: "SINA Departure", status: "Origin Halt" },
  { time: "11:30 AM", distanceKm: 350, speed: 85, speedLimit: 110, section: "Shimla Link", status: "Cruising" },
  { time: "01:20 PM", distanceKm: 440, speed: 90, speedLimit: 110, section: "Chandigarh Outer", status: "Cruising" },
  { time: "04:10 PM", distanceKm: 2210, speed: 92, speedLimit: 130, section: "Mumbai Run", status: "Cruising" },
  { time: "07:10 AM", distanceKm: 8810, speed: 92, speedLimit: 130, section: "Patna Link", status: "Live Speed" },
  { time: "11:20 AM", distanceKm: 10720, speed: 100, speedLimit: 130, section: "Dimapur Link", status: "Projected" },
  { time: "08:15 PM", distanceKm: 11300, speed: 0, speedLimit: 60, section: "Agartala Terminus", status: "Terminus" }
];

export function timeStringToMinutes(timeStr) {
  if (!timeStr || timeStr === "Source" || timeStr === "Terminates") return null;
  const cleanStr = timeStr.trim();
  const isPM = cleanStr.toUpperCase().includes("PM");
  const isAM = cleanStr.toUpperCase().includes("AM");
  const parts = cleanStr.replace(/[^\d:]/g, "").split(":");
  let hours = parseInt(parts[0], 10);
  const minutes = parseInt(parts[1] || "0", 10);
  if (isPM && hours < 12) hours += 12;
  if (isAM && hours === 12) hours = 0;
  return hours * 60 + minutes;
}

export function formatETAComparisonData(stations) {
  return stations.filter(s => s.scheduledArrival).map((stn) => {
    const rawSched = stn.scheduledArrival === 'Source' ? stn.scheduledDeparture : stn.scheduledArrival;
    const rawPred = stn.predictedArrival === 'Source' ? stn.predictedDeparture : stn.predictedArrival;
    const schedMin = timeStringToMinutes(rawSched);
    const predMin = timeStringToMinutes(rawPred);
    const baseMinutes = 360; // relative to 6:00 AM Srinagar dep
    const schedElapsed = schedMin !== null ? schedMin - baseMinutes : 0;
    const predElapsed = predMin !== null ? predMin - baseMinutes : 0;
    return {
      station: stn.name,
      stationCode: stn.code,
      distanceKm: stn.distanceKm,
      scheduledTime: rawSched,
      predictedTime: rawPred,
      scheduledMinutes: schedElapsed,
      predictedMinutes: predElapsed,
      delay: stn.delay || 0,
      delayFormatted: stn.delayFormatted || "On Time",
      status: stn.status,
      type: stn.type,
      platform: stn.platform,
      varianceMin: Math.max(0, predElapsed - schedElapsed)
    };
  });
}

export function calculateGeoDistanceKm(coord1, coord2) {
  const [lat1, lon1] = coord1;
  const [lat2, lon2] = coord2;
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return 6371 * c;
}

export function getCorridorTelemetryAtDistance(completedKm, stations, totalDistanceKm) {
  const fraction = completedKm / totalDistanceKm;
  return {
    completedDistanceKm: completedKm,
    progressPercentage: Math.round(fraction * 100)
  };
}

export const MAP_TILE_PROVIDERS = {
  dark: {
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
    subdomains: 'abcd',
    maxZoom: 20
  },
  osm: {
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
    subdomains: 'abc',
    maxZoom: 19
  },
  voyager: {
    url: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
    attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
    subdomains: 'abcd',
    maxZoom: 20
  }
};
