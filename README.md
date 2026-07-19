# RiskGlass — Travel Safety Risk Prediction System

A full-stack implementation of the Travel Safety Risk Prediction System PRD: a React frontend, a Node.js/Express REST API, and a MongoDB database, aggregating weather, health, political, and natural-disaster risk into destination briefings, alerts, travel plans, and an admin panel.

```
riskglass-project/
├── backend/         Node.js + Express + MongoDB (Mongoose) REST API
├── frontend/        React + Vite single-page app
├── static-demo/     Single-file HTML version (no setup, no backend — open directly in a browser)
├── docker-compose.yml   Runs backend + frontend + MongoDB together with one command
└── technical-documentation.md   Requirement-to-implementation map
```

## Option A — run everything with Docker (fastest)

Requires [Docker](https://docs.docker.com/get-docker/) and Docker Compose.

```bash
docker compose up --build
```

This starts MongoDB, the API on `http://localhost:5000`, and the frontend on `http://localhost:5173`.

Once the containers are up, seed the database (only needed the first time, or after wiping the `mongo` volume):

```bash
docker compose exec backend npm run seed
```

Then open **http://localhost:5173** and sign in with a demo account (see below) or register your own.

## Option B — run locally without Docker

### Prerequisites
- Node.js 18+
- A running MongoDB instance — either install MongoDB Community Server locally, run it via `docker run -d -p 27017:27017 mongo:7`, or use a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster and paste its connection string into `MONGO_URI`.

### 1. Backend

```bash
cd backend
cp .env.example .env      # edit MONGO_URI / JWT_SECRET if needed
npm install
npm run seed               # populates 20 destinations + demo accounts
npm run dev                # starts the API on http://localhost:5000
```

### 2. Frontend

In a second terminal:

```bash
cd frontend
cp .env.example .env       # VITE_API_URL defaults to http://localhost:5000/api
npm install
npm run dev                 # starts the app on http://localhost:5173
```

Open **http://localhost:5173**.

## Demo accounts

Created automatically by `npm run seed`:

| Role      | Email                  | Password  |
|-----------|-------------------------|-----------|
| Traveler  | demo@riskglass.app      | demo123   |
| Admin     | admin@riskglass.app     | admin123  |

Both are also available as one-tap buttons on the sign-in screen.

## What's implemented

**User module** — register/login (JWT + bcrypt-hashed passwords), destination search, overall + category-wise risk (weather / health / political / natural disaster), subscribe to alerts, save travel plans.

**Risk data module** — all four categories with Low/Moderate/High severity, seeded from a destination dataset in `backend/src/seed/seed.js` (stand-in for real weather/health/news APIs — see "Connecting real data feeds" below).

**Alert & notification module** — per-destination email/in-app toggles, pre-travel reminder slider, and a real-time warnings feed (`GET /api/destinations/warnings/live`) that the Alerts page polls on an interval.

**Admin module** — manual risk overrides per destination/category (`PUT /api/admin/overrides/:slug`), user report queue, KPI + risk-distribution analytics, and a downloadable `.txt` analytics report.

## API reference (backend)

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | – | Create an account |
| POST | `/api/auth/login` | – | Sign in, returns a JWT |
| GET | `/api/auth/me` | user | Current session |
| GET | `/api/destinations?q=` | – | Search destinations with effective risk |
| GET | `/api/destinations/:slug` | – | Full briefing for one destination |
| GET | `/api/destinations/warnings/live` | – | All destinations currently at Moderate/High |
| GET/POST/DELETE | `/api/plans` | user | Manage saved travel plans |
| GET/POST/PATCH/DELETE | `/api/subscriptions` | user | Manage alert subscriptions |
| POST | `/api/reports` | user | Submit a briefing issue report |
| GET/PATCH | `/api/reports` | admin | Review/triage reports |
| GET/PUT | `/api/admin/overrides` | admin | View/set manual risk overrides |
| GET | `/api/admin/analytics` | admin | KPI + distribution data |
| GET | `/api/admin/report` | admin | Downloadable analytics report (.txt) |

## Connecting real data feeds

The PRD calls for live weather, health-advisory, and political/news APIs. To wire those in:

1. Add API keys to `backend/.env` (e.g. `WEATHER_API_KEY`, `HEALTH_API_KEY`, `NEWS_API_KEY`).
2. Write a scheduled job (e.g. `node-cron`) that calls those APIs per destination and writes results into the `Destination` collection (or a new `RiskFeed` collection) on an interval.
3. The rest of the app — dashboard, alerts, admin overrides — already reads risk through `backend/src/utils/risk.js`'s `effectiveRisk()`, so no frontend changes are needed once real data lands in Mongo.

## Deploying

- **Backend** → Render, Railway, Fly.io, or an AWS EC2/ECS instance; point `MONGO_URI` at MongoDB Atlas for a managed database.
- **Frontend** → Vercel, Netlify, or any static host after `npm run build` (outputs to `frontend/dist`); set `VITE_API_URL` to your deployed backend's URL at build time.
- **Database** → MongoDB Atlas free tier is enough for evaluation/demo traffic.

## Notes

- Demo/report data (destinations, descriptions) is illustrative, matching the PRD's "aggregated risk data" concept, not a live feed — see "Connecting real data feeds" above.
- Passwords are hashed with bcrypt; JWTs are used for session auth. Rotate `JWT_SECRET` before any real deployment.
- `technical-documentation.md` in this folder has the full requirement-to-implementation map.
