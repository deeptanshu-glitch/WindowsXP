# WinXP Reborn

A full-stack browser desktop inspired by Windows XP, built with React, Express, MongoDB, Socket.IO, and Yjs.

## Features

- XP-style desktop, Start menu, taskbar, draggable icons, window controls, snapping, context menus, and themes
- Authenticated virtual file system with folders, uploads, search, version history, quotas, and Recycle Bin restore
- Virtual terminal with an allowlisted command set
- Collaborative Notepad with Yjs updates, Socket.IO presence, permissions, and automatic saving
- Gemini-powered Clippy with backend-only credentials and confirmed destructive operations
- Simulated Windows Task Manager plus browser-measured storage and performance information
- Docker Compose deployment for frontend, backend, and MongoDB

## Architecture

```mermaid
flowchart LR
    Browser[React Desktop] --> REST[Express REST API]
    Browser --> WS[Socket.IO]
    REST --> Mongo[(MongoDB)]
    REST --> Disk[(Per-user file storage)]
    REST --> Gemini[Gemini API]
    WS --> Mongo
    WS --> Disk
```

See [ARCHITECTURE.md](ARCHITECTURE.md) for component, authentication, and collaboration details.

## Stack

- Frontend: React 19, Vite, Tailwind CSS, React DnD
- Backend: Node.js, Express 5, JWT, bcrypt
- Database/storage: MongoDB, Mongoose, server disk storage
- Real-time: Socket.IO, Yjs
- AI: Google Gemini through the backend
- Testing: Node test runner, Supertest, Playwright
- Deployment: Docker, Docker Compose, nginx

## Local setup

### Requirements

- Node.js 22+
- MongoDB running locally or a MongoDB connection URI

### Backend

```powershell
cd backend
npm ci
Copy-Item .env.example .env
npm run dev
```

Set `MONGODB_URI`, `ACCESS_TOKEN_SECRET`, `REFRESH_TOKEN_SECRET`, and optionally `GEMINI_API_KEY` in `backend/.env`.

### Frontend

```powershell
cd frontend
npm ci
Copy-Item .env.example .env
npm run dev
```

The default frontend API URL is `http://localhost:8000`.

## Docker

Create a root `.env` from `.env.example`, provide JWT secrets, and run:

```powershell
docker compose up --build
```

- Frontend: `http://localhost:5173`
- Backend health: `http://localhost:8000/api/health`
- MongoDB: `localhost:27017`

## Verification

```powershell
cd frontend
npm run lint
npm run build
npm run test:e2e

cd ../backend
npm test
```

Current verification:

- Frontend lint: passing
- Frontend build: passing
- Backend tests: 3/3 passing
- Playwright: 2/2 passing
- Docker Compose configuration: passing

## Documentation

- [ARCHITECTURE.md](ARCHITECTURE.md)
- [API_DOCUMENTATION.md](API_DOCUMENTATION.md)
- [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md)
- [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md)
- [INTERVIEW_PREPARATION.md](INTERVIEW_PREPARATION.md)
- [RESUME_POINTS.md](RESUME_POINTS.md)
- [CONTRIBUTING.md](CONTRIBUTING.md)
- [CHANGELOG.md](CHANGELOG.md)

## Security

- Do not commit real `.env` files or secrets.
- File, chat, collaboration, and refresh operations require server-side authorization.
- Destructive Clippy actions require confirmation.
- The virtual terminal has an allowlist and never invokes host shell commands.

## Team

Bug Slayers
