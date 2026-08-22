# Dynamic Train ETA Forecasting System - Backend

This is the Node.js/Express backend foundation for the **Dynamic Train ETA Forecasting System**.

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB
- **ODM:** Mongoose
- **Authentication:** JWT, bcryptjs
- **Configuration:** dotenv, CORS

## Project Structure

```text
backend/
├── src/
│   ├── config/
│   │   └── db.js            # MongoDB database connection configuration
│   ├── controllers/         # Request controllers
│   ├── models/              # Mongoose data models
│   ├── routes/              # Express routing definitions
│   ├── services/            # Business logic layer
│   ├── middleware/          # Centralized error handler and other custom middleware
│   ├── utils/               # Helper utilities
│   ├── seed/                # Seed scripts and mock data
│   └── app.js               # Application entry point & Express configuration
├── .env                     # Local environment variables configuration (ignored by git)
├── .env.example             # Template for local environment configuration
├── package.json             # NPM dependencies and scripts config
└── README.md                # Project documentation
```

## Setup & Running

### 1. Prerequisites
- **Node.js** (v18 or higher recommended)
- **MongoDB** running locally or a remote MongoDB cluster URI.

### 2. Installation
Navigate to the `backend` directory and run:
```bash
npm install
```

### 3. Environment Variables
Copy `.env.example` to `.env` (already done for you during initialization) and edit as necessary:
```bash
cp .env.example .env
```

### 4. Running the Server

#### Development Mode (with hot-reloading)
```bash
npm run dev
```

#### Production Mode
```bash
npm start
```

#### Seeding Database
To populate or seed database with mock data:
```bash
npm run seed
```

> [!IMPORTANT]
> Seed data is simulated/demo data and is not official live railway data.

## API Endpoints

### Health Check
- **Endpoint:** `GET /api/health`
- **Response:**
  ```json
  {
    "success": true,
    "message": "Backend is running"
  }
  ```
