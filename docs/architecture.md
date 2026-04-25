# SheBuilds — System Architecture

## Overview
A monorepo containing a React/Vite frontend and a Node.js/Express backend sharing a single SQLite database. Running concurrently from the root package.json.

```
SheBuilds/
├── package.json         ← root: concurrently runner
├── docs/
│   ├── requirements.md  ← user personas, flows, gap analysis
│   ├── api.md           ← single source of truth for all REST APIs
│   ├── architecture.md  ← this file
│   └── safety.md        ← safety system documentation
├── backend/
│   ├── index.js         ← Express server, all routes
│   ├── db.js            ← SQLite schema + conditional seeding
│   ├── .env             ← JWT_SECRET
│   └── shebuilds.db     ← SQLite database (auto-created)
└── frontend/
    ├── src/
    │   ├── api.js           ← axios instance with JWT interceptor
    │   ├── App.jsx          ← router + navbar
    │   └── pages/
    │       ├── Login.jsx        ← signup + login
    │       ├── JobDashboard.jsx ← job listing + filters
    │       ├── JobDetails.jsx   ← job info + trust indicators + accept
    │       └── MyWork.jsx       ← safety mode + check-ins + escrow
    ├── .env             ← VITE_API_URL=http://localhost:3001
    └── tailwind.config.js
```

## Ports
| Service  | Port |
|----------|------|
| Backend  | 3001 |
| Frontend | 5173 |

## Data Flow
1. React frontend calls backend REST APIs via axios using `import.meta.env.VITE_API_URL`
2. JWT token stored in localStorage and attached via axios request interceptor
3. Backend uses better-sqlite3 (synchronous) for all DB operations
4. Passwords hashed with bcryptjs (cost factor 10) before storage

## Auth Flow
- POST /api/auth/signup → bcryptjs.hash(password) → store → return JWT
- POST /api/auth/login → bcryptjs.compare → return JWT
- All protected routes check `Authorization: Bearer <token>` header

## Safety Architecture
- Trust Score: stored on User model, surfaced on Job Details
- Risk Level: stored on Job model, color-coded (green/yellow/red)
- Safety Mode: frontend-only toggle enabling check-in + inactivity timer
- Check-ins: appended to Order.checkIns JSON array in SQLite
- Inactivity: 15-second demo timer (5 min in production), triggers UI alert

## Mock Escrow
- Worker marks complete → Order.status = 'completed'
- Employer confirms → Order.status = 'paid'
- No real payment integration (MVP mock)
