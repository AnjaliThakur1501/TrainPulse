# 🚆 RailPulse — Dynamic Train ETA & Delay Forecasting System

An end-to-end intelligent railway monitoring, dynamic ETA forecasting, and What-If simulation platform. It integrates a production-grade **Statistical/Physical Hybrid Train ETA Forecasting engine** built on Node.js/Express + MongoDB, and an interactive React (Vite) + Vanilla glassmorphism web dashboard.

---

## 🌟 Key Features

* **Statistical & Physical Hybrid Forecasting**: Estimates station-by-station travel times dynamically using physics equations ($Time = Distance / Speed$) adjusted by current telemetry speed, weather-related speed factor reductions, and database aggregates of historical station delays/halts.
* **Dynamic ETA Computation**: Calculates exact predicted arrivals for all upcoming route stations and final destinations on-the-fly.
* **What-If Simulation**: Recalculates simulated ETAs dynamically under user-defined scenario changes (speed variations, additional delays, and weather severities).
* **Explainable predictions**: Assembles natural language explanations dynamically based on active delay reasons (e.g. low speed, weather restrictions, halt delays).
* **Prediction Confidence Score**: Evaluates data availability points (telemetry parameters, historical runs volume, and weather reporting ratios) and categorizes rating into `High`, `Medium`, or `Low`.
* **Smart Notifications**: Generates localized alerts in English, Hindi, or Punjabi when trains depart, approach stations, arrive, or experience delay changes.
* **Alternative Train Recommendations**: Identifies overlapping trains on identical routes and recommends faster alternatives.
* **Dashboard Analytics**: Compiles system-wide KPIs (average delay, on-time percentage, running statuses, and speed variations) from MongoDB aggregates.
* **Model Monitoring**: Admin dashboard computing Mean Absolute Error (MAE) and Root Mean Squared Error (RMSE) of forecasts against actual completed runs.
* **Admin CRUD Management**: JWT-authorized endpoints to create, update, and delete trains (with cascade updates) and stations (with referential safety checks).

### Interactive Railway Corridor Map & Simulation Features
- **High-Fidelity Track Trajectory**: Real-world coordinates along the Northern Railway mainline (**New Delhi `NDLS` $\rightarrow$ Panipat `PNP` $\rightarrow$ Karnal `KUN` $\rightarrow$ Ambala Cantt `UMB` $\rightarrow$ Chandigarh `CDG`**).
- **Completed vs. Remaining Track Segments**: Dynamic solid vs. dashed polyline representation.
- **Dynamic Station & Train Markers**: Interactive status badges with live speed, direction heading, delay variance, platform numbers, and halt durations.
- **Multiple Base Layer Views**: Dark Navigation, OpenStreetMap Standard, and Clean Light with zero external API key requirements.
- **Explainable AI Factors**: Transparent operational input weighting (traction velocity impact, accumulated section delay, corridor weather, track works, caution orders, and historical performance rating).
- **2-Minute Demo Mode**: Automated 6-step guided walkthrough demonstrating corridor initialization, caution zones, delay expansion, scenario exploration, recovery, and terminuses.

---

## 🏗️ Repository Architecture

The project contains a modular layout with both a structured sub-folder architecture and root-level files:

```text
dynamic-train-eta-forcasting/
│
├── backend/                      # Node.js/Express + MongoDB Backend
│   ├── src/
│   │   ├── config/               # Database connection config
│   │   ├── controllers/          # Route controller logic
│   │   ├── middleware/           # JWT auth and error handlers
│   │   ├── models/               # Mongoose database schemas
│   │   ├── routes/               # Express routing configuration
│   │   ├── services/             # Dynamic forecasting & notifications
│   │   └── utils/                # Localization & prediction formatting
│   ├── package.json              # Backend dependencies
│   └── README.md                 # Backend documentation
│
├── frontend/                     # React (Vite) Frontend
│   ├── src/                      # UI components and pages (multi-page Router)
│   ├── public/                   # Static icon assets
│   ├── package.json              # Frontend dependencies
│   └── vite.config.js            # Build config
│
├── docs/                         # Documentation and charts
│
# Root level files (representing the root-level frontend integration)
├── src/                          # Root-level frontend source (single-page dashboard)
├── public/                       # Root-level public assets
├── index.html                    # Root-level index
├── package.json                  # Root-level dependencies
└── README.md                     # System documentation
```

---

## 🚀 Quick Start Guide

### 1. MongoDB & Backend Setup

Ensure you have a MongoDB instance running (locally or on Atlas) and Node.js installed.

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create a .env file based on .env.example and populate variables:
# PORT=5000
# NODE_ENV=development
# MONGO_URI=mongodb://localhost:27017/train-eta-db
# JWT_SECRET=your_jwt_secret_key
# JWT_EXPIRE=30d

# Seed the database with telemetry, weather, and historical records
npm run seed

# Launch Node.js Server (API starts at http://localhost:5000)
npm start
```

### 2. React Frontend (Modular Path) Setup

```bash
# Navigate to frontend directory
cd frontend

# Install NPM dependencies
npm install

# Start Vite development server
npm run dev
```

### 3. React Frontend (Root Path) Setup

```bash
# From root directory
npm install
npm run dev
```

---

## 📡 REST API Specification

### Public / Telemetry APIs
* `GET /api/health` — System status check
* `GET /api/trains?journeyDate=YYYY-MM-DD` — Search trains (filters by number, name, type, source, destination, and running day of the week)
* `GET /api/trains/:id` — Train details
* `GET /api/trains/:id/status` — Live telemetry tracking status
* `GET /api/trains/:id/route` — Station sequences and coordinates
* `GET /api/trains/:id/eta` — Dynamic ETA predictions
* `GET /api/stations` — Query stations (filters by code, name, city, state)
* `GET /api/analytics/dashboard` — System-wide aggregate statistics
* `POST /api/prediction` — ETA prediction query (supports target station ID checks)
* `POST /api/what-if` — What-if delay simulations
* `GET /api/trains/:id/alternatives` — Retrieve alternative train recommendations
* `GET /api/trains/:id/speed-analysis` — Speed history, variation, and trends
* `GET /api/trains/:id/historical-performance` — Aggregated delay performance histories

### Authenticated User Dashboard
* `POST /api/auth/register` — User signup & JWT token return
* `POST /api/auth/login` — User login verification & token return
* `POST /api/auth/logout` — Clear token
* `GET /api/auth/profile` — Fetch active profile details
* `GET /api/users/favorites` — Fetch favorited trains
* `POST /api/users/favorites` — Add train to favorites list
* `DELETE /api/users/favorites/:id` — Remove train from favorites
* `GET /api/users/searches` — Get recent searches list
* `POST /api/users/searches` — Save search query
* `GET /api/users/active-journeys` — Fetch active journeys list
* `POST /api/users/active-journeys` — Register active journey train
* `PATCH /api/users/language` — Change language preference (English, Hindi, Punjabi)
* `GET /api/notifications` — Retrieve localized user notifications
* `PATCH /api/notifications/:id/read` — Mark notification read
* `DELETE /api/notifications/:id` — Delete notification

### Restricted Administrative CRUD
* `GET /api/admin/metrics` — Model MAE, RMSE metrics (Admin only)
* `POST /api/admin/trains` — Create new Train & live status (Admin only)
* `PATCH /api/admin/trains/:id` — Update train details (Admin only)
* `DELETE /api/admin/trains/:id` — Cascading delete Train & status (Admin only)
* `POST /api/admin/stations` — Create new Station (Admin only)
* `PATCH /api/admin/stations/:id` — Update station details (Admin only)
* `DELETE /api/admin/stations/:id` — Safety checked Station Delete (Admin only)

---

## 📄 License

MIT License © 2026 RailPulse & Dynamic Train ETA Forecasting Platform.
