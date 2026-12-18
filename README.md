# CampusRide

Development implementation of a college transport system. Requires Node 20+ and MongoDB 7+ (local or Atlas). No Google Maps key needed.

## Run locally

From this directory run `npm install`. Copy `backend/.env.example` to `backend/.env` and `frontend/.env.example` to `frontend/.env`. On Windows use `copy` in Command Prompt or `Copy-Item` in PowerShell; on macOS/Linux use `cp`. Set MONGO_URI and replace JWT_SECRET with a random secret (`node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`). Start MongoDB. Run `npm run seed` once against an empty development database, then `npm run dev`. Open http://localhost:5173. API health: http://localhost:4000/api/health.

| Role | Email | Password |
|---|---|---|
| Admin | admin@campusride.test | Admin@123 |
| Driver | driver@campusride.test | Driver@123 |
| Student | student@campusride.test | Student@123 |

Seed creates five buses, routes and drivers, twenty students, completed trips and a welcome notification. Seed refuses production and nonempty databases. Demo stops are illustrative.

## Test live tracking

Open separate browser profiles for driver and student. Sign in with the primary demo accounts (same assigned bus). Driver starts trip and grants GPS permission. Alternatively choose Simulate GPS in development; the marker is explicitly labeled simulated. Student should see updates every few seconds. End trip to stop publishing. GPS requires HTTPS or localhost. A phone accessing a LAN IP over HTTP may not have GPS access. Do not operate controls while driving. Browser suspension can interrupt GPS.

## Tests and deployment

`npm test` runs dependency-free GPS validation and distance unit tests. `npm run build` builds frontend. For Vercel/Netlify use frontend as project root, npm install, npm run build, output dist; set VITE_API_URL to HTTPS backend URL. For Render/Railway use backend root, npm install, npm start, configure MONGO_URI (Atlas), JWT_SECRET, CLIENT_ORIGIN (exact frontend HTTPS origin), NODE_ENV=production and provider PORT. Enable WebSockets. Do not seed demo credentials in production. A secure initial administrator provisioning workflow must be established before production use. OSM attribution is included; review tile usage policy before deploying at scale.

## Verification and limitations

Four GPS unit tests passed and all backend JavaScript files passed node --check. Dependency installation was blocked by DNS access to registry.npmjs.org; MongoDB was not installed in the build environment. Frontend build, API integration, authentication, sockets and browser workflows have not been executed. This is a development implementation, not a production-certified release. Outstanding requirements include password reset delivery, separate student/driver collections, full assignment integrity and socket revocation on assignment changes, audit logs, route editing via map, reliable ETA, CSV import, advanced reports/charts, read receipts, dedicated emergency records, automated end-to-end tests and production hardening. Admin assignment currently uses record IDs and route stops use JSON. GPS history expires after 30 days. Review authorization and concurrency before exposing real student data.
