/**
 * Weather presets & corridor atmospheric conditions for Train ETA Simulation
 */

export const WEATHER_PRESETS = [
  {
    id: "clear",
    name: "Clear & Normal",
    temp: "28°C",
    condition: "Sunny / Clear",
    visibility: "10 km (High)",
    impact: "Optimal (Zero Impact)",
    speedFactor: 1.0,
    delayRiskMin: 0,
    description: "Standard operating conditions. Full track speed limits permitted."
  },
  {
    id: "rain",
    name: "Moderate Rain",
    temp: "24°C",
    condition: "Rainy & Wet Track",
    visibility: "5.5 km (Moderate)",
    impact: "Minor (Wet Rails)",
    speedFactor: 0.94,
    delayRiskMin: 3,
    description: "Wet track adhesion factor applied. Locomotive braking distance increased by 8%."
  },
  {
    id: "fog",
    name: "Dense Fog",
    temp: "14°C",
    condition: "Dense Fog (Winter Alert)",
    visibility: "250 m (Very Low)",
    impact: "Severe (Caution Speeds)",
    speedFactor: 0.65,
    delayRiskMin: 12,
    description: "Fog pilot safety regulations enforced. Speed capped at 60 km/h between stations."
  },
  {
    id: "storm",
    name: "Monsoon Thunderstorm",
    temp: "21°C",
    condition: "Heavy Storm & Crosswinds",
    visibility: "2 km (Low)",
    impact: "High (Overhead Line Caution)",
    speedFactor: 0.78,
    delayRiskMin: 8,
    description: "High crosswind alerts and waterlogging caution orders in low-lying sections."
  }
];

export const DEFAULT_WEATHER = WEATHER_PRESETS[0];
