# RiskGlass — Travel Safety Risk Prediction System
### Technical Documentation

## 1. What this package is
A full-stack implementation of the PRD: a **React (Vite) frontend**, a **Node.js/Express REST API**, and a **MongoDB database** (via Mongoose), plus a `static-demo/` single-file HTML build that needs no setup for quick evaluation. All three live in this zip — see the root `README.md` for how to run each.

Every functional requirement in the PRD is implemented end to end against the real API and database: registration/login (JWT + bcrypt), destination search, a four-category risk dashboard (weather / health / political / natural disaster), an alert & notification center with a live real-time warnings feed, a travel-plan tracker, and an admin panel with manual overrides, user reports, and a downloadable analytics report.

Risk data itself (the weather/health/political/disaster levels per destination) is a seeded dataset rather than a live external feed — see §7, "Connecting real data feeds" in the README, for how to wire in the real APIs the PRD specifies without touching the frontend.

## 2. Design direction
The interface takes its cue from field optics — a rangefinder or spyglass used to read conditions before setting out. The risk score renders as a lens dial with a focus-ring of tick marks and a needle resting on the current band, rather than a generic progress bar. Typography pairs a slab serif (headings) with a utilitarian sans (body) and a monospace (data readouts, timestamps), on a dark instrument-case shell with warm brass accents and ground-glass content panels.

## 3. Pages (7, per the ≥6–8 page requirement)
1. **Login / Register** — tabbed auth, plus one-tap demo logins (traveler and admin)
2. **Destination Search** — live filter across 20 monitored destinations
3. **Risk Dashboard** — overall risk gauge, per-category cards, 30-day trend sparkline, subscribe / save-plan / report actions
4. **Alert Settings** — per-destination email/in-app toggles, pre-travel reminder window, recent alert feed
5. **My Travel Plans** — add/remove trips, each tagged with live risk
6. **Admin Panel** — KPIs, risk-distribution chart, manual risk-override table, user report queue
7. **Nav shell / session** — persistent top bar, role-aware navigation, mobile menu

## 4. Functional requirement → implementation map
| PRD requirement | Where it lives |
|---|---|
| Register/Login | `POST /api/auth/register`, `POST /api/auth/login` — JWT issued, bcrypt-hashed passwords |
| Search destination | `GET /api/destinations?q=` — Search page, debounced query |
| Overall + category risk | `GET /api/destinations/:slug` — Dashboard lens dial + 4 category cards |
| Subscribe to alerts | `POST/DELETE /api/subscriptions` — Dashboard button → Alerts page |
| Save travel plans | `POST/DELETE /api/plans` — Dashboard + Plans page |
| Weather/health/political alerts | Category cards on the Dashboard, one field per category on `Destination` |
| Natural disaster notifications | 4th dashboard category card + dedicated source label |
| Severity classification (Low/Mod/High) | Color-coded badges throughout, computed by `effectiveRisk()`/`overallSeverity()` |
| Email / in-app notifications | `PATCH /api/subscriptions/:id` — per-subscription toggles in Alerts page |
| Pre-travel reminders | Reminder-window slider in Alerts page (`reminderDays` field on `Subscription`) |
| Real-time destination warnings | `GET /api/destinations/warnings/live`, polled every 7s from the Alerts page |
| Admin: monitor feeds, update alerts | `GET/PUT /api/admin/overrides` — manual override table, 4 categories |
| Admin: manage user reports | `POST /api/reports` (any user) + `GET/PATCH /api/reports` (admin) |
| Admin: generate analytics reports | `GET /api/admin/report` — streams a timestamped `.txt` summary (KPIs, distribution, per-destination breakdown, open reports) |
| Historical risk tracking | 30-day trend sparkline, computed deterministically per destination in `backend/src/utils/risk.js` |

## 5. Data model (MongoDB collections, via Mongoose)
- **User** — `{name, email, password (bcrypt-hashed), role: 'traveler'|'admin'}`
- **Destination** — `{slug, name, country, weather, health, political, disaster, wDesc, hDesc, pDesc, dDesc}`
- **RiskOverride** — `{destinationSlug, weather?, health?, political?, disaster?, updatedBy}` — admin manual overrides; `effectiveRisk()` in `backend/src/utils/risk.js` merges these over the base `Destination` values
- **Report** — `{user, destinationSlug, message, status: 'open'|'resolved'}`
- **TravelPlan** — `{user, destinationSlug, startDate, endDate}`
- **Subscription** — `{user, destinationSlug, email, inapp, reminderDays}`, unique per `(user, destinationSlug)`

Full schema definitions are in `backend/src/models/`.

## 6. Architecture (per PRD tech stack)
- **Frontend:** React 18 + Vite (`frontend/`), React Router for the 6-page shell, a small `fetch`-based API client (`frontend/src/api.js`), and React Context for auth/toast state.
- **Backend:** Node.js + Express (`backend/`), route modules per resource (`auth`, `destinations`, `plans`, `subscriptions`, `reports`, `admin`), JWT bearer auth middleware, bcrypt password hashing.
- **Database:** MongoDB via Mongoose, matching §5.
- **External data:** destinations are seeded (`backend/src/seed/seed.js`) rather than pulled live; the README's "Connecting real data feeds" section describes wiring in a real weather/health/news API without touching the frontend.
- **Deployment:** any Node host (Render/Railway/Fly.io/AWS) for the backend, any static host (Vercel/Netlify) for the built frontend, and MongoDB Atlas for the database — see the README's "Deploying" section.

## 7. What's left for a production launch
1. Connect real weather, health-advisory, and political/news APIs into a scheduled job that writes into `Destination`/`RiskOverride` on an interval, replacing the seeded dataset.
2. Add real email delivery (e.g. via SendGrid/SES) for subscriptions with `email: true` — currently the preference is stored but no email is sent.
3. Rotate `JWT_SECRET` and set real environment variables before any public deployment; the `.env.example` values are placeholders only.
4. Deploy backend + frontend + a managed MongoDB instance and point the client at the live API URL for the "live deployed link" deliverable.

## 8. Known limitations
- Risk data is a seeded dataset, not a live external feed — clearly documented, and isolated behind `effectiveRisk()` so swapping in real data doesn't require frontend changes.
- No real email/SMS dispatch yet — notification preferences are stored and the in-app real-time feed is live, but outbound email is not wired to a provider.
- `static-demo/` (the single-file HTML build) uses browser-local storage instead of the real API/database and is meant only as a no-setup preview, not the production build.
