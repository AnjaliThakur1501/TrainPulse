const mongoose = require('mongoose');
const dotenv = require('dotenv');
const dns = require('dns');

try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch (err) {
  console.warn('Warning: Could not set custom DNS servers', err.message);
}

// Import Models
const User = require('../models/User');
const Train = require('../models/Train');
const Station = require('../models/Station');
const Route = require('../models/Route');
const TrainStatus = require('../models/TrainStatus');
const HistoricalPerformance = require('../models/HistoricalPerformance');
const Prediction = require('../models/Prediction');
const Weather = require('../models/Weather');
const Notification = require('../models/Notification');

// Load environment variables
dotenv.config();

// Helper to calculate actual time based on scheduled time and delay minutes
function addMinutesToTime(timeStr, minutes) {
  if (!timeStr || timeStr === 'Source' || timeStr === 'Destination') return timeStr;
  const [hourStr, minStr] = timeStr.split(':');
  let h = parseInt(hourStr, 10);
  let m = parseInt(minStr, 10);
  if (isNaN(h) || isNaN(m)) return timeStr;

  m += minutes;
  while (m >= 60) {
    m -= 60;
    h = (h + 1) % 24;
  }
  while (m < 0) {
    m += 60;
    h = (h - 1 + 24) % 24;
  }

  const paddedH = String(h).padStart(2, '0');
  const paddedM = String(m).padStart(2, '0');
  return `${paddedH}:${paddedM}`;
}

const stationsData = [
  { stationCode: 'NDLS', stationName: 'New Delhi', city: 'New Delhi', state: 'Delhi', latitude: 28.6139, longitude: 77.2090, platforms: 16 },
  { stationCode: 'UMB', stationName: 'Ambala Cantt Junction', city: 'Ambala', state: 'Haryana', latitude: 30.3283, longitude: 76.8277, platforms: 8 },
  { stationCode: 'LDH', stationName: 'Ludhiana Junction', city: 'Ludhiana', state: 'Punjab', latitude: 30.9010, longitude: 75.8573, platforms: 7 },
  { stationCode: 'JUC', stationName: 'Jalandhar City Junction', city: 'Jalandhar', state: 'Punjab', latitude: 31.3256, longitude: 75.5792, platforms: 5 },
  { stationCode: 'ASR', stationName: 'Amritsar Junction', city: 'Amritsar', state: 'Punjab', latitude: 31.6340, longitude: 74.8723, platforms: 6 },
  { stationCode: 'CDG', stationName: 'Chandigarh Junction', city: 'Chandigarh', state: 'Chandigarh', latitude: 30.7063, longitude: 76.8266, platforms: 6 },
  { stationCode: 'PNP', stationName: 'Panipat Junction', city: 'Panipat', state: 'Haryana', latitude: 29.3909, longitude: 76.9635, platforms: 4 },
  { stationCode: 'KUN', stationName: 'Karnal', city: 'Karnal', state: 'Haryana', latitude: 29.6857, longitude: 76.9905, platforms: 3 },
  { stationCode: 'KKDE', stationName: 'Kurukshetra Junction', city: 'Kurukshetra', state: 'Haryana', latitude: 29.9695, longitude: 76.8198, platforms: 3 },
  { stationCode: 'PTA', stationName: 'Patiala', city: 'Patiala', state: 'Punjab', latitude: 30.3400, longitude: 76.3800, platforms: 3 },
  { stationCode: 'BTI', stationName: 'Bathinda Junction', city: 'Bathinda', state: 'Punjab', latitude: 30.2110, longitude: 74.9454, platforms: 7 },
  { stationCode: 'JHL', stationName: 'Jakhal Junction', city: 'Jakhal', state: 'Haryana', latitude: 29.7950, longitude: 75.8286, platforms: 3 },
  { stationCode: 'DUI', stationName: 'Dhuri Junction', city: 'Dhuri', state: 'Punjab', latitude: 30.3703, longitude: 75.8670, platforms: 4 },
  { stationCode: 'SAG', stationName: 'Sangrur', city: 'Sangrur', state: 'Punjab', latitude: 30.2440, longitude: 75.8450, platforms: 2 },
  { stationCode: 'ROK', stationName: 'Rohtak Junction', city: 'Rohtak', state: 'Haryana', latitude: 28.8955, longitude: 76.6066, platforms: 3 },
  { stationCode: 'JIND', stationName: 'Jind Junction', city: 'Jind', state: 'Haryana', latitude: 29.3243, longitude: 76.3150, platforms: 4 },
  { stationCode: 'FZR', stationName: 'Firozpur Cantt Junction', city: 'Firozpur', state: 'Punjab', latitude: 30.9161, longitude: 74.6063, platforms: 5 },
  { stationCode: 'FDK', stationName: 'Faridkot', city: 'Faridkot', state: 'Punjab', latitude: 30.6775, longitude: 74.7508, platforms: 2 },
  { stationCode: 'KOT', stationName: 'Kotkapura Junction', city: 'Kotkapura', state: 'Punjab', latitude: 30.5840, longitude: 74.8250, platforms: 3 },
  { stationCode: 'ABS', stationName: 'Abohar Junction', city: 'Abohar', state: 'Punjab', latitude: 30.1245, longitude: 74.2980, platforms: 3 },
  { stationCode: 'SGNR', stationName: 'Shri Ganganagar Junction', city: 'Sri Ganganagar', state: 'Rajasthan', latitude: 29.9130, longitude: 73.8820, platforms: 3 },
  { stationCode: 'HW', stationName: 'Haridwar Junction', city: 'Haridwar', state: 'Uttarakhand', latitude: 29.9457, longitude: 78.1642, platforms: 9 },
  { stationCode: 'DDN', stationName: 'Dehradun Terminal', city: 'Dehradun', state: 'Uttarakhand', latitude: 30.3157, longitude: 78.0322, platforms: 4 },
  { stationCode: 'RK', stationName: 'Roorkee', city: 'Roorkee', state: 'Uttarakhand', latitude: 29.8703, longitude: 77.8920, platforms: 3 },
  { stationCode: 'SRE', stationName: 'Saharanpur Junction', city: 'Saharanpur', state: 'Uttar Pradesh', latitude: 29.9640, longitude: 77.5372, platforms: 6 },
  { stationCode: 'YJUD', stationName: 'Yamunanagar-Jagadhri', city: 'Yamunanagar', state: 'Haryana', latitude: 30.1340, longitude: 77.2940, platforms: 3 },
  { stationCode: 'KLK', stationName: 'Kalka', city: 'Kalka', state: 'Haryana', latitude: 30.8339, longitude: 76.9348, platforms: 4 },
  { stationCode: 'SOL', stationName: 'Solan', city: 'Solan', state: 'Himachal Pradesh', latitude: 30.9125, longitude: 77.1086, platforms: 2 },
  { stationCode: 'SML', stationName: 'Shimla', city: 'Shimla', state: 'Himachal Pradesh', latitude: 31.1048, longitude: 77.1734, platforms: 3 },
  { stationCode: 'MET', stationName: 'Meerut City Junction', city: 'Meerut', state: 'Uttar Pradesh', latitude: 28.9800, longitude: 77.7000, platforms: 4 },
  { stationCode: 'GZB', stationName: 'Ghaziabad Junction', city: 'Ghaziabad', state: 'Uttar Pradesh', latitude: 28.6600, longitude: 77.4200, platforms: 6 }
];

const trainsData = [
  {
    trainNumber: '12001',
    trainName: 'New Delhi - Amritsar Shatabdi Express',
    trainType: 'Superfast',
    sourceCode: 'NDLS',
    destinationCode: 'ASR',
    runningDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    averageSpeed: 75,
    status: 'RUNNING',
    routeSchedule: [
      { code: 'NDLS', arrival: '06:00', departure: '06:00', halt: 0, distance: 0 },
      { code: 'PNP', arrival: '07:12', departure: '07:14', halt: 2, distance: 90 },
      { code: 'UMB', arrival: '08:35', departure: '08:40', halt: 5, distance: 200 },
      { code: 'LDH', arrival: '09:55', departure: '10:00', halt: 5, distance: 310 },
      { code: 'JUC', arrival: '10:52', departure: '10:55', halt: 3, distance: 370 },
      { code: 'ASR', arrival: '12:05', departure: '12:05', halt: 0, distance: 450 }
    ]
  },
  {
    trainNumber: '12925',
    trainName: 'Paschim Express',
    trainType: 'Express',
    sourceCode: 'NDLS',
    destinationCode: 'ASR',
    runningDays: ['Monday', 'Wednesday', 'Friday'],
    averageSpeed: 60,
    status: 'RUNNING',
    routeSchedule: [
      { code: 'NDLS', arrival: '14:00', departure: '14:00', halt: 0, distance: 0 },
      { code: 'PNP', arrival: '15:25', departure: '15:27', halt: 2, distance: 90 },
      { code: 'KUN', arrival: '16:02', departure: '16:04', halt: 2, distance: 124 },
      { code: 'UMB', arrival: '17:25', departure: '17:35', halt: 10, distance: 200 },
      { code: 'LDH', arrival: '19:15', departure: '19:25', halt: 10, distance: 310 },
      { code: 'JUC', arrival: '20:22', departure: '20:25', halt: 3, distance: 370 },
      { code: 'ASR', arrival: '21:55', departure: '21:55', halt: 0, distance: 450 }
    ]
  },
  {
    trainNumber: '12046',
    trainName: 'Chandigarh New Delhi Shatabdi Express',
    trainType: 'Superfast',
    sourceCode: 'CDG',
    destinationCode: 'NDLS',
    runningDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    averageSpeed: 80,
    status: 'RUNNING',
    routeSchedule: [
      { code: 'CDG', arrival: '07:40', departure: '07:40', halt: 0, distance: 0 },
      { code: 'UMB', arrival: '08:25', departure: '08:30', halt: 5, distance: 45 },
      { code: 'KUN', arrival: '09:20', departure: '09:22', halt: 2, distance: 125 },
      { code: 'PNP', arrival: '09:50', departure: '09:52', halt: 2, distance: 159 },
      { code: 'NDLS', arrival: '11:15', departure: '11:15', halt: 0, distance: 249 }
    ]
  },
  {
    trainNumber: '12497',
    trainName: 'Shan-e-Punjab Express',
    trainType: 'Superfast',
    sourceCode: 'NDLS',
    destinationCode: 'ASR',
    runningDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    averageSpeed: 68,
    status: 'DELAYED',
    routeSchedule: [
      { code: 'NDLS', arrival: '06:40', departure: '06:40', halt: 0, distance: 0 },
      { code: 'PNP', arrival: '07:55', departure: '07:57', halt: 2, distance: 90 },
      { code: 'KUN', arrival: '08:24', departure: '08:26', halt: 2, distance: 124 },
      { code: 'KKDE', arrival: '08:50', departure: '08:52', halt: 2, distance: 157 },
      { code: 'UMB', arrival: '09:55', departure: '10:05', halt: 10, distance: 200 },
      { code: 'PTA', arrival: '10:43', departure: '10:45', halt: 2, distance: 250 },
      { code: 'LDH', arrival: '11:55', departure: '12:05', halt: 10, distance: 310 },
      { code: 'JUC', arrival: '12:50', departure: '12:55', halt: 5, distance: 370 },
      { code: 'ASR', arrival: '14:15', departure: '14:15', halt: 0, distance: 450 }
    ]
  },
  {
    trainNumber: '14506',
    trainName: 'Ludhiana - Chandigarh Passenger',
    trainType: 'Passenger',
    sourceCode: 'LDH',
    destinationCode: 'CDG',
    runningDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    averageSpeed: 45,
    status: 'RUNNING',
    routeSchedule: [
      { code: 'LDH', arrival: '17:30', departure: '17:30', halt: 0, distance: 0 },
      { code: 'DUI', arrival: '18:25', departure: '18:30', halt: 5, distance: 62 },
      { code: 'SAG', arrival: '18:48', departure: '18:50', halt: 2, distance: 78 },
      { code: 'PTA', arrival: '19:40', departure: '19:45', halt: 5, distance: 129 },
      { code: 'UMB', arrival: '20:50', departure: '21:00', halt: 10, distance: 179 },
      { code: 'CDG', arrival: '21:55', departure: '21:55', halt: 0, distance: 224 }
    ]
  },
  {
    trainNumber: '14525',
    trainName: 'Ambala - Sri Ganganagar Intercity Express',
    trainType: 'Intercity',
    sourceCode: 'UMB',
    destinationCode: 'SGNR',
    runningDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    averageSpeed: 52,
    status: 'EARLY',
    routeSchedule: [
      { code: 'UMB', arrival: '05:05', departure: '05:05', halt: 0, distance: 0 },
      { code: 'PTA', arrival: '05:53', departure: '05:55', halt: 2, distance: 50 },
      { code: 'DUI', arrival: '06:50', departure: '06:55', halt: 5, distance: 101 },
      { code: 'BTI', arrival: '08:40', departure: '08:50', halt: 10, distance: 201 },
      { code: 'ABS', arrival: '09:48', departure: '09:50', halt: 2, distance: 276 },
      { code: 'SGNR', arrival: '10:55', departure: '10:55', halt: 0, distance: 344 }
    ]
  },
  {
    trainNumber: '12231',
    trainName: 'Dehradun Terminal - New Delhi Express',
    trainType: 'Express',
    sourceCode: 'DDN',
    destinationCode: 'NDLS',
    runningDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    averageSpeed: 55,
    status: 'CANCELLED',
    routeSchedule: [
      { code: 'DDN', arrival: '22:30', departure: '22:30', halt: 0, distance: 0 },
      { code: 'HW', arrival: '23:45', departure: '23:55', halt: 10, distance: 52 },
      { code: 'RK', arrival: '00:35', departure: '00:37', halt: 2, distance: 93 },
      { code: 'SRE', arrival: '01:25', departure: '01:35', halt: 10, distance: 128 },
      { code: 'YJUD', arrival: '02:03', departure: '02:05', halt: 2, distance: 158 },
      { code: 'UMB', arrival: '03:10', departure: '03:20', halt: 10, distance: 209 },
      { code: 'KKDE', arrival: '03:53', departure: '03:55', halt: 2, distance: 251 },
      { code: 'KUN', arrival: '04:21', departure: '04:23', halt: 2, distance: 285 },
      { code: 'PNP', arrival: '04:53', departure: '04:55', halt: 2, distance: 319 },
      { code: 'NDLS', arrival: '06:15', departure: '06:15', halt: 0, distance: 409 }
    ]
  },
  {
    trainNumber: '54304',
    trainName: 'Kalka - Delhi Passenger',
    trainType: 'Passenger',
    sourceCode: 'KLK',
    destinationCode: 'NDLS',
    runningDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    averageSpeed: 40,
    status: 'RUNNING',
    routeSchedule: [
      { code: 'KLK', arrival: '14:40', departure: '14:40', halt: 0, distance: 0 },
      { code: 'CDG', arrival: '15:15', departure: '15:25', halt: 10, distance: 37 },
      { code: 'UMB', arrival: '16:15', departure: '16:25', halt: 10, distance: 82 },
      { code: 'KKDE', arrival: '17:18', departure: '17:20', halt: 2, distance: 124 },
      { code: 'KUN', arrival: '18:03', departure: '18:05', halt: 2, distance: 158 },
      { code: 'PNP', arrival: '18:48', departure: '18:50', halt: 2, distance: 192 },
      { code: 'NDLS', arrival: '20:50', departure: '20:50', halt: 0, distance: 282 }
    ]
  },
  {
    trainNumber: '52455',
    trainName: 'Himalayan Queen Toy Train',
    trainType: 'DEMO Express',
    sourceCode: 'KLK',
    destinationCode: 'SML',
    runningDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    averageSpeed: 18,
    status: 'RUNNING',
    routeSchedule: [
      { code: 'KLK', arrival: '12:10', departure: '12:10', halt: 0, distance: 0 },
      { code: 'SOL', arrival: '15:05', departure: '15:10', halt: 5, distance: 47 },
      { code: 'SML', arrival: '17:20', departure: '17:20', halt: 0, distance: 96 }
    ]
  },
  {
    trainNumber: '14011',
    trainName: 'Himsagar Express Local',
    trainType: 'Express',
    sourceCode: 'NDLS',
    destinationCode: 'LDH',
    runningDays: ['Friday'],
    averageSpeed: 55,
    status: 'ON_TIME',
    routeSchedule: [
      { code: 'NDLS', arrival: '21:40', departure: '21:40', halt: 0, distance: 0 },
      { code: 'ROK', arrival: '22:48', departure: '22:50', halt: 2, distance: 71 },
      { code: 'JIND', arrival: '23:38', departure: '23:40', halt: 2, distance: 128 },
      { code: 'JHL', arrival: '00:32', departure: '00:35', halt: 3, distance: 200 },
      { code: 'DUI', arrival: '01:30', departure: '01:35', halt: 5, distance: 262 },
      { code: 'LDH', arrival: '02:40', departure: '02:40', halt: 0, distance: 324 }
    ]
  }
];

const weatherPatterns = {
  NORMAL: { severity: 'NORMAL', weatherDelayProbability: 5, impactOnETA: 0, rainfall: 0, fog: false, tempRange: [25, 35], visibility: 6000 },
  LOW: { severity: 'LOW', weatherDelayProbability: 15, impactOnETA: 5, rainfall: 4, fog: false, tempRange: [20, 25], visibility: 4000 },
  MODERATE: { severity: 'MODERATE', weatherDelayProbability: 35, impactOnETA: 15, rainfall: 20, fog: false, tempRange: [16, 20], visibility: 2000 },
  HIGH: { severity: 'HIGH', weatherDelayProbability: 60, impactOnETA: 45, rainfall: 0, fog: true, tempRange: [10, 15], visibility: 500 },
  SEVERE: { severity: 'SEVERE', weatherDelayProbability: 90, impactOnETA: 95, rainfall: 0, fog: true, tempRange: [4, 8], visibility: 100 }
};

const seedDatabase = async () => {
  try {
    console.log('Connecting to database...');
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/train-eta-db');
    console.log('Database connected successfully.');

    // 1. CLEAR OLD DEMO DATA
    console.log('Wiping out existing collections...');
    await User.deleteMany({});
    await Train.deleteMany({});
    await Station.deleteMany({});
    await Route.deleteMany({});
    await TrainStatus.deleteMany({});
    await HistoricalPerformance.deleteMany({});
    await Prediction.deleteMany({});
    await Weather.deleteMany({});
    await Notification.deleteMany({});
    console.log('Collections cleared.');

    // 2. INSERT STATIONS
    console.log('Inserting station records...');
    const insertedStations = await Station.insertMany(stationsData);
    console.log(`Successfully seeded ${insertedStations.length} stations.`);

    // Build Station reference maps
    const stationCodeMap = {};
    insertedStations.forEach(station => {
      stationCodeMap[station.stationCode] = station;
    });

    // 3. INSERT TRAINS AND ROUTES
    console.log('Generating trains and route sequences...');
    let totalRoutesInserted = 0;
    const insertedTrains = [];

    for (const trainInfo of trainsData) {
      const sourceStation = stationCodeMap[trainInfo.sourceCode];
      const destinationStation = stationCodeMap[trainInfo.destinationCode];

      if (!sourceStation || !destinationStation) {
        throw new Error(`Invalid source/destination station code for train ${trainInfo.trainNumber}`);
      }

      // Calculate totalStations and totalDistance
      const totalStations = trainInfo.routeSchedule.length;
      const totalDistance = trainInfo.routeSchedule[totalStations - 1].distance;
      const scheduledDeparture = trainInfo.routeSchedule[0].departure;
      const scheduledArrival = trainInfo.routeSchedule[totalStations - 1].arrival;

      // Map route codes to ObjectIds
      const routeIds = trainInfo.routeSchedule.map(stop => {
        const stationObj = stationCodeMap[stop.code];
        if (!stationObj) {
          throw new Error(`Station code ${stop.code} in train ${trainInfo.trainNumber} route not found`);
        }
        return stationObj._id;
      });

      // Create train document
      const trainDoc = await Train.create({
        trainNumber: trainInfo.trainNumber,
        trainName: trainInfo.trainName,
        trainType: trainInfo.trainType,
        sourceStation: sourceStation._id,
        destinationStation: destinationStation._id,
        totalDistance: totalDistance,
        totalStations: totalStations,
        scheduledDeparture: scheduledDeparture,
        scheduledArrival: scheduledArrival,
        runningDays: trainInfo.runningDays,
        route: routeIds,
        averageSpeed: trainInfo.averageSpeed,
        status: trainInfo.status
      });

      insertedTrains.push(trainDoc);

      // Create Route sequence documents
      for (let i = 0; i < trainInfo.routeSchedule.length; i++) {
        const stop = trainInfo.routeSchedule[i];
        const stationObj = stationCodeMap[stop.code];

        await Route.create({
          trainId: trainDoc._id,
          stationId: stationObj._id,
          sequenceNumber: i + 1,
          scheduledArrival: stop.arrival,
          scheduledDeparture: stop.departure,
          haltDuration: stop.halt,
          distanceFromSource: stop.distance
        });
        totalRoutesInserted++;
      }
    }
    console.log(`Successfully seeded ${insertedTrains.length} trains.`);
    console.log(`Successfully seeded ${totalRoutesInserted} route sequences.`);

    // 4. INSERT TRAIN STATUS TELEMETRY (Exactly 1 for each train)
    console.log('Seeding real-time TrainStatus records...');
    let statusesSeeded = 0;
    
    // Different delay scenarios to mock realistic operations
    const delays = [5, 15, -3, 0, 45, 0, -5, 12, 0, 30];
    const statusEnums = ['RUNNING', 'DELAYED', 'RUNNING', 'ARRIVED', 'DELAYED', 'AT_STATION', 'APPROACHING', 'RUNNING', 'APPROACHING', 'DELAYED'];

    for (let index = 0; index < insertedTrains.length; index++) {
      const train = insertedTrains[index];
      const origTrainData = trainsData[index];
      
      // Determine simulated position (around midpoint of its route schedule)
      const midpointIndex = Math.floor(origTrainData.routeSchedule.length / 2);
      const currentStop = origTrainData.routeSchedule[midpointIndex];
      const lastStop = origTrainData.routeSchedule[midpointIndex - 1] || currentStop;
      const nextStop = origTrainData.routeSchedule[midpointIndex + 1] || currentStop;

      const currentStation = stationCodeMap[currentStop.code];
      const lastStation = stationCodeMap[lastStop.code];
      const nextStation = stationCodeMap[nextStop.code];

      // Interpolated/approximate current coordinates (offset slightly from current station coordinates)
      const currentLat = currentStation.latitude + 0.015;
      const currentLong = currentStation.longitude - 0.015;

      const delayVal = delays[index % delays.length];
      const speedVal = train.status === 'CANCELLED' ? 0 : Math.round(train.averageSpeed * 0.95);
      const coveredDist = currentStop.distance;
      const remDist = Math.max(0, train.totalDistance - coveredDist);

      await TrainStatus.create({
        trainId: train._id,
        currentStation: currentStation._id,
        lastStation: lastStation._id,
        nextStation: nextStation._id,
        currentLatitude: currentLat,
        currentLongitude: currentLong,
        currentSpeed: speedVal,
        averageSpeed: train.averageSpeed,
        distanceCovered: coveredDist,
        remainingDistance: remDist,
        currentDelay: delayVal,
        status: statusEnums[index % statusEnums.length],
        lastUpdated: new Date()
      });
      statusesSeeded++;
    }
    console.log(`Successfully seeded ${statusesSeeded} TrainStatus records.`);

    // 5. SEED HISTORICAL PERFORMANCE RECORDS (Minimum 100 records)
    console.log('Generating HistoricalPerformance records (Target: 100+)...');
    const historicalRecords = [];
    const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const timesOfDay = ['Morning', 'Afternoon', 'Evening', 'Night'];

    // Loop through each train
    for (let t = 0; t < insertedTrains.length; t++) {
      const train = insertedTrains[t];
      const origTrainData = trainsData[t];

      // We will simulate 3 historic run dates for each station along the route
      for (const stop of origTrainData.routeSchedule) {
        const stationObj = stationCodeMap[stop.code];
        
        for (let run = 1; run <= 3; run++) {
          // Generate realistic varying delays (e.g. between -8 and 45 minutes)
          // We add deterministic variation using train number and sequence number
          const baseDelay = (parseInt(train.trainNumber, 10) % 7) + (stop.distance % 12);
          const variation = (run * 7) - 10;
          let simulatedDelay = baseDelay + variation;
          
          // Cancellations or massive delays can occur
          if (train.trainNumber === '12231') {
            simulatedDelay = simulatedDelay + 60; // historical delay on Dehradun Express
          }

          // Generate actual arrival time based on scheduled arrival and delay
          const actualArrival = addMinutesToTime(stop.arrival, simulatedDelay);

          // Get day and time of day
          const day = daysOfWeek[(baseDelay + run) % daysOfWeek.length];
          let timeOf = 'Morning';
          if (stop.arrival !== 'Source' && stop.arrival !== 'Destination') {
            const hour = parseInt(stop.arrival.split(':')[0], 10);
            if (hour >= 5 && hour < 12) timeOf = 'Morning';
            else if (hour >= 12 && hour < 17) timeOf = 'Afternoon';
            else if (hour >= 17 && hour < 22) timeOf = 'Evening';
            else timeOf = 'Night';
          }

          // Mock date: simulated run dates in past weeks
          const mockDate = new Date();
          mockDate.setDate(mockDate.getDate() - (run * 7));

          historicalRecords.push({
            trainId: train._id,
            stationId: stationObj._id,
            date: mockDate,
            scheduledArrival: stop.arrival,
            actualArrival: actualArrival,
            delay: simulatedDelay,
            haltDuration: stop.halt > 0 ? Math.max(0, stop.halt + (simulatedDelay % 3)) : 0,
            averageSpeed: Math.round(train.averageSpeed + (simulatedDelay % 10) - 5),
            dayOfWeek: day,
            timeOfDay: timeOf
          });
        }
      }
    }

    const insertedHistory = await HistoricalPerformance.insertMany(historicalRecords);
    console.log(`Successfully seeded ${insertedHistory.length} historical performance logs.`);

    // 6. SEED WEATHER DATA FOR STATIONS
    console.log('Generating weather reports for stations...');
    let weatherSeeded = 0;
    const severities = ['NORMAL', 'LOW', 'MODERATE', 'HIGH', 'SEVERE'];

    for (let s = 0; s < insertedStations.length; s++) {
      const station = insertedStations[s];
      // Select weather pattern based on station index to create variations
      const patternKey = severities[s % severities.length];
      const pattern = weatherPatterns[patternKey];

      const temperature = Math.round(pattern.tempRange[0] + (Math.random() * (pattern.tempRange[1] - pattern.tempRange[0])));
      
      await Weather.create({
        stationId: station._id,
        temperature: temperature,
        rainfall: pattern.rainfall,
        fog: pattern.fog,
        visibility: pattern.visibility,
        severity: pattern.severity,
        weatherDelayProbability: pattern.weatherDelayProbability,
        impactOnETA: pattern.impactOnETA,
        timestamp: new Date()
      });
      weatherSeeded++;
    }
    console.log(`Successfully seeded ${weatherSeeded} station Weather records.`);

    console.log('\n========================================');
    console.log('DATABASE SEED COMPLETED');
    console.log('========================================');
    console.log(`Stations: ${insertedStations.length}`);
    console.log(`Trains: ${insertedTrains.length}`);
    console.log(`Routes: ${totalRoutesInserted}`);
    console.log(`Train Status: ${statusesSeeded}`);
    console.log(`Historical Records: ${insertedHistory.length}`);
    console.log(`Weather Records: ${weatherSeeded}`);
    console.log('Predictions: 0');
    console.log('Notifications: 0');
    console.log('Database: Connected');
    console.log('Status: SUCCESS');
    console.log('========================================\n');

    await mongoose.disconnect();
    console.log('Database disconnected cleanly.');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
