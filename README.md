# CampusRide -- College Bus Management System

CampusRide is a proposed full-stack college transport management website with separate student, driver and administrator accounts. Drivers share their smartphone GPS location during active trips, allowing authorized students to track their assigned bus on a live map.

> Project status: This README describes the intended implementation and setup conventions. Source code has not been supplied or verified. Commands, endpoints and environment variables below must match the generated implementation.

## Features

  --------------------------------------------------------------------------------------------------------
  Student                           Driver                         Administrator
  --------------------------------- ------------------------------ ---------------------------------------
  Track assigned bus live           Start and end trips            Manage buses, students and drivers

  View pickup point and timetable   Share real GPS coordinates     Create routes and stops

  View estimated arrival time       Report delays and breakdowns   Monitor the entire fleet

  Receive announcements             Send emergency alerts          Send announcements and export reports

  Submit feedback                   View assigned route            Manage complaints and trip history
  --------------------------------------------------------------------------------------------------------

## Technology stack

-   Frontend: React, Vite, Tailwind CSS, Leaflet, OpenStreetMap, Lucide React, Recharts
-   Backend: Node.js, Express.js, Socket.IO
-   Database: MongoDB and Mongoose
-   Authentication: JWT, bcrypt and server-side role-based authorization
-   Location: Browser Geolocation API

## Architecture

``` text
Driver smartphone (GPS)
        |
        v
Authenticated Socket.IO / Express backend
        |                     |
        v                     v
     MongoDB           Authorized socket rooms
                              |
                       Student / Admin maps
```

## Prerequisites

-   Node.js 22 or a compatible supported LTS release
-   npm
-   MongoDB locally or a MongoDB Atlas database
-   Git (optional)
-   A GPS-enabled smartphone and modern browser for real tracking

## Suggested project structure

``` text
campusride/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── dashboards/
│   │   ├── hooks/
│   │   ├── context/
│   │   └── services/
│   ├── .env.example
│   └── package.json
├── backend/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── sockets/
│   ├── scripts/
│   ├── tests/
│   ├── .env.example
│   └── package.json
└── README.md
```

## Local installation

Once the source code has been generated, open the project folder in VS Code. Install dependencies in both directories.

``` bash
cd backend
npm install
cd ../frontend
npm install
```

Create `backend/.env` using the following example:

``` dotenv
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/campusride
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
NODE_ENV=development
GPS_SIMULATION_ENABLED=false
```

Generate a strong secret with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`. Never commit `.env` files. For MongoDB Atlas, replace the local URI with your database connection string and configure database access.

Create `frontend/.env`:

``` dotenv
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

### Seed development data

The backend should provide an `npm run seed` script to create demo accounts, buses, routes and stops. Run it only against a development database.

``` bash
cd backend
npm run seed
```

### Start the application

Terminal 1 (from project root):

``` bash
cd backend
npm run dev
```

Terminal 2 (from project root):

``` bash
cd frontend
npm run dev
```

Open `http://localhost:5173`. The proposed API base URL is `http://localhost:5000/api`.

## Development demo accounts

These accounts are expected to be created by the seed script; they are not existing or verified accounts.

  Role      Email                     Password
  --------- ------------------------- -------------
  Admin     admin@campusride.test     Admin@123
  Driver    driver@campusride.test    Driver@123
  Student   student@campusride.test   Student@123

Never enable these default credentials in production.

## How to use the application

1.  Log in as administrator and create a route with ordered stops and pickup times.
2.  Add a bus and assign a driver, route and students to it.
3.  Log in as the assigned driver on a GPS-enabled smartphone.
4.  While safely parked, select **Start Trip** and grant location permission.
5.  Log in as an assigned student on a different device and open **Live Tracking**.
6.  Confirm that the map marker and last-updated time change as fresh coordinates arrive.
7.  End the trip from the driver dashboard while safely parked and verify that tracking stops.

## Real-time GPS tracking

The driver frontend uses `navigator.geolocation.watchPosition()` with high accuracy enabled. During an active trip, it sends available GPS updates approximately every 3--5 seconds. The server validates the authenticated driver, assigned bus, active trip, coordinates and timestamps, stores the latest location, and broadcasts it to authorized students and administrators. Students load the last stored location before subscribing to updates.

Show location accuracy, last update time, trip status and stale/offline indicators. ETA must be labeled as an estimate and remain unavailable when reliable routing or speed information is missing.

**Important:** Geolocation requires HTTPS or a trusted local context such as localhost. Opening an HTTP LAN address on a phone may not allow GPS access. For testing across devices, use an HTTPS deployment or secure development tunnel and configure both API and socket URLs. A browser may suspend tracking when the screen locks or the tab is closed. Reliable background GPS requires a suitable native mobile application or dedicated tracking device.

## Proposed REST API

All protected endpoints require authentication and appropriate role/record permissions.

  Method          Endpoint                    Purpose
  --------------- --------------------------- -------------------------------
  POST            `/api/auth/login`           Authenticate user
  GET             `/api/auth/me`              Current user profile
  GET, POST       `/api/buses`                List or create buses
  PATCH, DELETE   `/api/buses/:id`            Update or deactivate bus
  GET, POST       `/api/students`             List or create students
  GET, POST       `/api/drivers`              List or create drivers
  GET, POST       `/api/routes`               List or create routes
  POST            `/api/trips/start`          Start assigned trip
  POST            `/api/trips/:id/end`        End assigned trip
  GET             `/api/buses/:id/location`   Latest authorized location
  GET, POST       `/api/notifications`        Read or publish announcements
  GET, POST       `/api/complaints`           Manage feedback
  POST            `/api/emergency-alerts`     Submit emergency alert
  GET             `/api/reports`              Administrative reports

## Socket.IO events

  Event                      Direction
  -------------------------- ---------------------------------
  `join_bus_room`            Authorized client to server
  `join_admin_room`          Admin to server
  `driver_location_update`   Assigned driver to server
  `bus_location_update`      Server to authorized viewers
  `trip_status_update`       Server to authorized viewers
  `bus_delay`                Server to authorized viewers
  `emergency_alert`          Server to authorized recipients
  `new_notification`         Server to authorized recipients

Authenticate connections and verify every room subscription and location update on the server. REST trip actions and socket notifications should share the same trip state.

## Database collections

Users, Students, Drivers, Buses, Routes, Trips, LocationHistory, Notifications, Complaints, EmergencyAlerts and AuditLogs. Use unique indexes for identifiers, validated relationships, timestamps and a configurable GPS history retention policy.

## Security and privacy

-   Hash passwords with bcrypt; enforce roles and record-level access on the backend.
-   Use HTTPS, restricted CORS, rate limiting and input validation.
-   Keep secrets out of source control and frontend bundles.
-   Track drivers only with permission during active trips; stop the watcher on trip end.
-   Restrict student access to authorized buses and minimize personal data exposure.
-   Label simulated GPS data and disable simulation in production.
-   Emergency alerts are internal transport notifications, not a replacement for emergency services.

## Testing checklist

-   [ ] All three roles can log in and log out.
-   [ ] Unauthorized API requests and socket subscriptions are rejected.
-   [ ] Admin can create and assign buses, routes, drivers and students.
-   [ ] Real GPS updates appear on a second device without page refresh.
-   [ ] GPS permission denial and network disconnection are handled.
-   [ ] Reconnection restores current trip and location state.
-   [ ] Ending a trip stops tracking and rejects further location updates.
-   [ ] Notifications, complaints and emergency alerts work.
-   [ ] Mobile layouts and production builds work.

Suggested commands, once implemented: `npm test` in backend and frontend, and `npm run build` in frontend. No tests have been executed for this README.

## Deployment

-   Database: MongoDB Atlas.
-   Backend: Render, Railway or another host supporting persistent WebSocket connections. Configure production secrets, database URI and allowed frontend origin.
-   Frontend: Vercel or Netlify. Use `npm run build` and publish `dist`. Set the production API and Socket.IO HTTPS URLs and configure SPA route fallback.
-   Verify real GPS tracking on two separate devices after deployment. Follow OpenStreetMap attribution and tile usage policies; use a suitable tile provider for production traffic.

## Troubleshooting

  ------------------------------------------------------------------------------------------------------
  Issue                               Check
  ----------------------------------- ------------------------------------------------------------------
  GPS permission denied               HTTPS, browser permissions and device location settings

  Bus marker not moving               Active trip, GPS availability, socket authentication and network

  Database connection failed          MongoDB URI, credentials and network access

  CORS or socket errors               Allowed frontend origin and backend URL

  Tracking stops when screen locks    Browser background restrictions

  Student cannot see bus              Student assignment and authorized socket room
  ------------------------------------------------------------------------------------------------------

## Future enhancements

Native Android driver app, push notifications, road-based ETA, QR boarding attendance and transport fee management.

## License

Choose and add an appropriate license before distributing the source code.
