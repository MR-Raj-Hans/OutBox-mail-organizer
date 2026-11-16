# Outbox Mail Organizer

Outbox is a small email scheduling service built for the Outbox Labs SDE intern assessment. It lets each user compose, schedule, inspect, and cancel their own email deliveries. A MongoDB record is the source of truth; a Redis-backed BullMQ job provides the durable delayed wake-up.

## Features

- Registration and login with bcrypt password hashing and signed JWT access tokens.
- User-owned email records with indexes, validation, timestamps, status transitions, search, sorting, and pagination.
- India-localized date/time display and saved profile location (city, state, and country).
- India-local scheduling in `Asia/Kolkata`, stored as UTC instants.
- Persistent BullMQ delayed jobs, a separate worker, retry with exponential backoff, configurable concurrency and global send rate limiting.
- Worker reconciliation restores missing queue jobs from MongoDB after restarts and recovers stale `sending` records.
- Cancellation uses an atomic MongoDB status transition. Only `scheduled` records can be cancelled.
- Nodemailer SMTP support and automatic temporary Ethereal account creation when SMTP credentials are omitted.
- This app manages outgoing scheduled emails; it does not authenticate with Gmail or import incoming inbox messages. SMTP settings are only used to send mail.
- Dashboard, scheduled/sent/failed views, email details, responsive layout, and accessible loading, empty, and error states.
- API and schedule rate limits, Helmet headers, input validation, centralized errors, structured logs, and dependency health checks.
- Docker Compose with MongoDB, Redis AOF persistence, API, dedicated worker, and a production-built frontend.

## Stack

React 18, Vite, JavaScript, Axios, React Router, Express, Node.js 22, Mongoose, MongoDB 7, BullMQ 5, Redis 7, Nodemailer, Ethereal Email, Docker Compose.

## Architecture

```mermaid
flowchart LR
  Browser[React + Vite / Nginx] -->|JWT REST| API[Express API]
  API --> Mongo[(MongoDB<br/>authoritative email records)]
  API --> Queue[(Redis AOF<br/>BullMQ delayed jobs)]
  Worker[Dedicated BullMQ worker] --> Queue
  Worker --> Mongo
  Worker --> SMTP[Nodemailer / Ethereal or SMTP]
  API --> Health[Mongo + Redis health check]
```

## Features by layer

### Backend

- Registration and login with bcrypt password hashing, JWT authentication, and per-user data ownership.
- Email scheduler that saves each message in MongoDB and creates a delayed BullMQ job in Redis.
- Dedicated worker that sends through SMTP or Ethereal, updates delivery status, retries failures with exponential backoff, and applies configured concurrency and send-rate limits.
- Restart recovery that reconciles scheduled MongoDB records with Redis jobs, plus API and schedule request limits.

### Frontend

- Register/sign-in forms and authenticated dashboard with status totals and recent activity.
- Compose form with India-time scheduling and formatted message content.
- Scheduled, sent, and failed tables with search, sorting, pagination, and email details/cancellation.

## One-file start on Windows

1. Install and open Docker Desktop, then wait until its engine is running.
2. Double-click `START-OUTBOX.bat`, or run `.\START-OUTBOX.bat` in the VS Code terminal.
3. The launcher creates a local `.env` if needed, starts MongoDB, Redis, the API, email worker, and web app, waits for the API health check, then opens `http://localhost:8080/register`.

Registration is prefilled with Raj Hans, `rajh4420@gmail.com`, and Bengaluru, Karnataka, India. Change these fields if needed; the password is never prefilled. If the account already exists, use the Sign in link. This creates an Outbox login using that address; it does not sign in to Google or read your Gmail inbox.

The launcher prints service logs if the API does not become healthy. You can inspect them later with `docker compose logs -f api` or check `http://localhost:8080/api/health`. Stop services with `docker compose down`; this keeps MongoDB and Redis data. `docker compose down -v` deletes local data.

The dashboard formats dates for India (`en-IN`) and scheduled emails use `Asia/Kolkata`, independent of the computer's current timezone.

## Quick start with Docker Compose

1. Copy `.env.example` to `.env` and set a long random `JWT_SECRET`. To use a real SMTP relay, fill `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, and `EMAIL_FROM`. For local Ethereal preview, leave SMTP fields blank.
2. Run `docker compose up --build -d` from the repository root.
3. Open [http://localhost:8080](http://localhost:8080), register an account, and schedule an email.
4. Check service status at [http://localhost:8080/api/health](http://localhost:8080/api/health). View worker output with `docker compose logs -f worker`.

Docker Compose keeps MongoDB and Redis data in named volumes (`mongo_data`, `redis_data`). Redis runs with append-only persistence. MongoDB is available to local tools such as Compass on `127.0.0.1:27018` (loopback only); Redis remains private to the Compose network. The API is published only on loopback port 4000 for the Vite development proxy. `docker compose down` stops services while preserving volumes; `docker compose down -v` deletes those local data volumes. The local stack uses Google's Docker Hub mirror for the official MongoDB and Redis images.

### Windows local development

From PowerShell in the repository root:

```powershell
nvm use 22.18.0
Copy-Item .env.example .env
```

Edit `.env` and set a unique `JWT_SECRET`. For Vite development, set `FRONTEND_ORIGIN=http://localhost:5173`. Leave SMTP fields blank to use Ethereal when outbound access is available.

```powershell
npm run install:all
npm run dev
```

This Node/Vite mode expects MongoDB and Redis to already be reachable at the URLs in `.env`. For the Compose MongoDB, set `MONGODB_URI=mongodb://localhost:27018/outbox_mail_organizer`; Redis remains private, so use a separate Redis service or the full Docker stack. Open `http://localhost:5173`; check `http://localhost:4000/api/health` for database readiness. For the complete one-file Docker stack, run `START-OUTBOX.bat` or `docker compose up --build -d` and open `http://localhost:8080`.

## Run each service independently

### Prerequisites

- Node.js 22.12 or newer and npm for running the services without Docker.
- MongoDB 7 (local or managed).
- Redis 7 (local or managed) with persistence enabled for deployments.
- Network access to `ethereal.email` to create a temporary Ethereal account, or SMTP credentials.

This workstation also has Node 20.11.1 installed; use Node 22.12+ for local npm scripts (`nvm use 22.18.0` in PowerShell on this machine). The one-file Docker launcher uses Node inside the containers.

### Backend API

```bash
cd backend
npm install
```

Set backend environment variables in the repository root `.env` (dotenv loads it when run from the root) or export them in the backend process environment. Start the API with `npm run dev` (watch mode) or `npm start`. The API listens on port 4000 by default.

For local Vite development, set `FRONTEND_ORIGIN=http://localhost:5173`; the checked-in `.env.example` uses port 8080 for the Docker Compose frontend. `DOCKER_MONGODB_URI` and `DOCKER_REDIS_URL` can override Compose's local service URLs when using managed services.

### BullMQ email worker

With MongoDB and Redis available and the same backend environment set:

```bash
cd backend
npm run dev:worker
```

Production worker command: `npm run worker`. Run one or more worker processes; `EMAIL_WORKER_CONCURRENCY` controls concurrent jobs per process, and BullMQ's Redis-backed limiter coordinates the configured send rate.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Vite serves the app on port 5173 and proxies `/api` to `http://localhost:4000`. For another API origin, set `VITE_API_BASE_URL` at frontend build time. The production build is `npm run build`; `npm run preview` serves that build for local inspection.

### Root convenience commands

Run `npm install` at the root, then install backend and frontend dependencies with `npm run install:all`. `npm run dev` starts API, worker, and Vite together. `npm run build` builds the frontend. `npm test` runs the backend and frontend suites.

## Environment variables

See `.env.example` for the full list. Key values:

| Variable | Purpose | Default |
|---|---|---|
| `MONGODB_URI` | MongoDB connection | `mongodb://localhost:27017/outbox_mail_organizer` |
| `REDIS_URL` | BullMQ Redis connection | `redis://localhost:6379` |
| `JWT_SECRET` | JWT signing secret; replace in production | development-only fallback |
| `FRONTEND_ORIGIN` | CORS origin(s), comma-separated | `http://localhost:5173` |
| `DOCKER_FRONTEND_ORIGIN` | CORS origin for Docker Compose; independent of local Vite settings | `http://localhost:8080` |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` | Optional SMTP relay settings | blank host selects Ethereal |
| `EMAIL_FROM` | Visible sender address | `Outbox Labs <no-reply@outboxlabs.test>` |
| `EMAIL_MAX_PER_MINUTE` | BullMQ worker send rate | `30` |
| `EMAIL_WORKER_CONCURRENCY` | Jobs processed per worker | `5` |
| `EMAIL_MAX_ATTEMPTS` | Attempts before a record becomes failed | `5` |
| `EMAIL_RETRY_DELAY_MS` | Initial exponential retry delay | `5000` |
| `EMAIL_RECONCILE_INTERVAL_MS` | Mongo-to-Redis reconciliation period | `30000` |
| `EMAIL_PROCESSING_STALE_MS` | Recovery age for interrupted sends | `900000` |
| `*_RATE_LIMIT_*` | Auth, API, and schedule request limits | See `.env.example` |

Docker Compose fixes the API and worker container timezone to India Standard Time (`Asia/Kolkata`).

No secrets are committed. For production, use managed MongoDB and Redis with private networking, TLS, credentials, backups, and durable persistence; use an authenticated SMTP relay and a randomly generated `JWT_SECRET`.

## API

All JSON responses use `{ "success": true, "data": ... }` on success and `{ "success": false, "error": { "code", "message" } }` on error. Authenticated routes expect `Authorization: Bearer <token>`.

| Method | Route | Description |
|---|---|---|
| `POST` | `/api/auth/register` | `{ name, email, password, location? }`; creates user and returns JWT |
| `POST` | `/api/auth/login` | `{ email, password }`; returns JWT |
| `GET` | `/api/auth/me` | Current user |
| `POST` | `/api/emails` | `{ to, subject, bodyHtml, scheduledAt }`; `scheduledAt` must be ISO 8601 with timezone and in the future |
| `GET` | `/api/emails` | `page`, `limit`, `status`, `search`, `sort`, `order` query parameters |
| `GET` | `/api/emails/:id` | One email owned by the current user |
| `PATCH` | `/api/emails/:id/cancel` | Cancel a scheduled email |
| `GET` | `/api/dashboard/stats` | Status totals and recent activity |
| `GET` | `/api/health` | MongoDB and Redis readiness |

## Scheduling, persistence, and delivery guarantees

On schedule, the API first creates a MongoDB record and then adds a delayed BullMQ job keyed by the record ID. If Redis is briefly unavailable, the record stays in MongoDB and reconciliation retries queue insertion. On worker startup and every reconciliation interval, it restores missing jobs, ignores active/delayed jobs, and resets records stuck in `sending` beyond `EMAIL_PROCESSING_STALE_MS`. The worker atomically claims only records still in `scheduled` status; cancellation atomically changes that status before attempting to remove its queue job, so a queued job that races cancellation cannot claim delivery.

This design provides durable scheduling and **at-least-once delivery attempts**, not exactly-once SMTP delivery. If an SMTP server accepts a message and the worker crashes before MongoDB records `sent`, recovery may retry and the recipient may receive a duplicate. SMTP acceptance also does not prove inbox delivery. Failed jobs are retried with exponential backoff; after the final attempt the record is `failed` and appears in the Failed view. Ethereal captures test messages and provides a preview URL; it does not deliver mail to real inboxes.

## Rate limit and concurrency demonstration

For a local demonstration, set `EMAIL_MAX_PER_MINUTE=2` and `EMAIL_WORKER_CONCURRENCY=1`, restart the worker, then schedule several messages for the same minute. Inspect `docker compose logs -f worker` (or the terminal running `npm run worker`) and the email status screens. The worker starts no more than one job concurrently and BullMQ rate-limits sends to two per minute. Restore a higher limit after the demonstration. `SCHEDULE_RATE_LIMIT_MAX` limits API scheduling requests separately.

To demonstrate restart persistence, schedule an email at least two minutes ahead, stop the API and worker while leaving MongoDB and Redis running, then restart both before the scheduled time. The email should remain scheduled and the worker will resume it. For a Redis queue loss scenario, clear only a disposable development Redis database while the API and MongoDB remain up, then restart the worker: reconciliation rebuilds delayed jobs from MongoDB. Never flush a shared or production Redis instance.

## Tests and verification

```bash
npm test
npm run build
```

### Troubleshooting registration errors

If registration shows an error while using the one-file Docker setup, check `docker compose ps` and run `curl.exe http://localhost:8080/api/health`. MongoDB and Redis must be healthy; MongoDB is published to Compass on `localhost:27018`, Redis remains inside the Compose network, and the API is available on `localhost:4000`. Use `docker compose logs --tail=50 api worker` to inspect startup errors. For Node/Vite development, use Node 22.12+ and ensure the database URLs in `.env` point to reachable MongoDB and Redis services.

Backend tests cover HTML sanitization, plain-text conversion, request validation, and bounded pagination. Frontend tests cover the login form's accessible fields and password visibility control. Service-level checks for real MongoDB/Redis, SMTP delivery, cancellation races, restarts, retry timing, rate limiting, and worker concurrency require the services and SMTP/Ethereal network access to be running; use the Docker Compose setup and the demonstrations above. Record observed results when submitting; unit tests alone do not prove those live-service behaviors.

### Verification run

On 16 November 2026, the backend suite passed 6 tests and the frontend suite passed 1 test on Node 22.18.0, and the Vite production build succeeded. The Docker Compose stack was built and run with all five services; the API health endpoint reported MongoDB and Redis connected. A live smoke flow verified account registration, authenticated profile lookup, scheduling, listing, cancellation, and dashboard counts; temporary test records were removed. Actual SMTP/Ethereal delivery and preview, restart-before-send behavior, retry exhaustion, rate limiting under load, concurrency behavior, and cross-user isolation were not verified in that run and still need to be shown or tested before claiming them as demonstrated.

## Assumptions and trade-offs

- Every account has one personal workspace. There are no team invitations or shared inboxes.
- Email content is a small, sanitized HTML subset plus generated plain text. Attachments and recurring schedules are out of scope.
- JWTs are stored in browser local storage for this assessment app; a production deployment should consider secure, HttpOnly cookies and CSRF controls.
- Cancellation is available only before the worker claims a message. Once SMTP delivery begins, cancellation is rejected to avoid a misleading guarantee.
- The Ethereal account is created lazily by Nodemailer when the worker first needs to send and no SMTP settings are configured. The runtime needs outbound access to Ethereal's account service and SMTP host.
- BullMQ jobs and MongoDB records are durable only to the extent that their configured storage and volumes are durable. Production services need backups, Redis persistence, monitoring, and retention policies.

## GitHub and deployment readiness

The repository excludes `.env`, dependency folders, build output, and logs. The app uses environment-based service configuration and multi-stage Docker builds. The `main` branch is connected to the private GitHub repository `MR-Raj-Hans/OutBox-mail-organizer` and Railway watches it for deployments. Keep credentials in Railway variables, not in Git.

### Example hosted deployment with Railway

Railway can deploy services from a GitHub monorepo and use the Dockerfiles in `backend/` and `frontend/`. Set the API and frontend root directories to `/backend` and `/frontend`; add Railway MongoDB and Redis services, then reference their `MONGO_URL` and `REDIS_URL` values as `MONGODB_URI` and `REDIS_URL` on the API service. The standard scalable layout uses separate `api`, `worker`, and `frontend` services, with the worker start command `npm run worker`. If the plan cannot allocate another service, the backend Dockerfile uses `npm run start:railway`, which supervises the API and BullMQ worker in one container. Local Docker Compose continues to run API and worker as separate services. Railway documents the MongoDB/Redis templates and their service variables in its [MongoDB](https://docs.railway.com/databases/mongodb) and [Redis](https://docs.railway.com/databases/redis) guides.

Generate public domains for the API and frontend. Set API `FRONTEND_ORIGIN` to the exact frontend origin, and set the API health check path to `/api/health`. Railway's frontend Nginx config forwards `/api` over HTTPS to the API's public domain, while local Docker Compose mounts a separate config that forwards to `api:4000`. Set the frontend build variable `VITE_API_BASE_URL=/api` so both use the same-origin proxy. Keep the worker private when using a dedicated worker service. Store `JWT_SECRET` and any SMTP credentials in Railway variables, never in Git. Railway supports monorepo root directories, Dockerfiles, service variables, and health checks in its [monorepo](https://docs.railway.com/deployments/monorepo), [Dockerfile](https://docs.railway.com/builds/dockerfiles), [variables](https://docs.railway.com/variables), and [healthcheck](https://docs.railway.com/deployments/healthchecks) guides.

Important for this app: Railway blocks SMTP on Free, Trial, and Hobby plans; Ethereal uses SMTP. For Ethereal on Railway, choose a plan that permits SMTP. Otherwise, use a host that permits outbound SMTP or change the mailer to an HTTPS email API. See Railway's [outbound networking rules](https://docs.railway.com/networking/outbound-networking). Check provider pricing before creating services.
