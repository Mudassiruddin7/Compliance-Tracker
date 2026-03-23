# Compliance Tracker

Compliance Tracker is an internal operations tool for compliance analysts managing filing deadlines across multiple clients. The app is designed for a Monday-morning workflow: choose a client, see the next deadlines immediately, spot overdue work without hunting for it, update task status inline, and add new tasks without leaving the main screen.

## Local Setup

From a fresh clone:

```bash
npm install
npm run dev
```

That starts the API at `http://localhost:3001` and the Vite frontend at `http://localhost:5173`.

To reset the seeded SQLite database back to the demo state:

```bash
npm run reset-db
```

`reset-db` deletes the local SQLite file and its WAL sidecars. The next server start recreates the database with the seeded clients and tasks, including overdue items for demo and review flows.

## Environment Variables

The repo includes `.env.example`. For local development you can usually leave `VITE_API_BASE_URL` empty and let the Vite proxy talk to the Express server. For a split deploy, set `VITE_API_BASE_URL` to the live backend URL on the frontend host, set `ALLOWED_ORIGIN` on the backend to the frontend domain, and point `DATABASE_PATH` at the mounted SQLite file location.

## Deployment Shape

The deployment-ready setup in this repo assumes a Vercel frontend and a Railway backend. I chose Railway for the backend because the current Express plus SQLite architecture benefits from a long-running Node process and persistent disk, which keeps the API simple and avoids rewriting the four endpoints into serverless handlers before it is necessary. The frontend stays a static Vite deploy on Vercel and reads `VITE_API_BASE_URL` at build time, which keeps the browser bundle free of hardcoded localhost values.

For the backend, mount a Railway volume at `/data`, set `DATABASE_PATH=/data/compliance-tracker.db`, and set `ALLOWED_ORIGIN` to the Vercel frontend domain. For the frontend, set `VITE_API_BASE_URL` to the Railway service URL, then build and deploy normally on Vercel.

## Deployed Links

Frontend URL: pending live Vercel deployment from this workspace

Backend health check: pending live Railway deployment from this workspace

The codebase is prepared for those URLs, but I could not complete the final deploy from this shell because Vercel is installed but not authenticated here, and Railway CLI or account access is not configured.

## How It Works

The backend exposes four endpoints:

- `GET /clients`
- `GET /clients/:id/tasks?status=&category=`
- `POST /clients/:id/tasks`
- `PATCH /tasks/:id/status`

The frontend uses TanStack Query for fetching, cache invalidation, and optimistic inline status updates. Status and category filters are applied server-side. Task text search and sort are applied client-side on the already-filtered task list so the visible counts, stats bar, and rendered cards all reflect the same derived view.

## Tradeoffs

Overdue is treated as a derived state instead of a stored state. The database stores `pending`, `in_progress`, and `completed`, and the API computes overdue from due date plus completion state. That keeps the model from drifting into contradictions like a task being both completed and overdue, and it means analysts never have to manually set or unset overdue as a status. The tradeoff is that every place that cares about overdue has to use the same rule consistently, which is why the derivation is centralized in the API response shape.

SQLite is a good fit for this take-home because it keeps setup friction low, makes the app runnable without external credentials, and lets the reviewer inspect persisted state immediately. It starts to break down when you need concurrent writers across multiple app instances, higher write throughput, or managed backups and failover by default. The migration path is straightforward because the API surface is already isolated behind Express; the next step would be moving the schema to Postgres, Turso, or Supabase and swapping the database adapter without changing the analyst-facing workflow.

Filtering is intentionally split. Status and category filtering happen server-side because those are the filters that map cleanly to indexed query params and should scale with data size. Task text search and sort happen client-side on the returned task set because they are lightweight, keep the interface responsive, and were faster to ship for the current scope. If the task volume grew enough that text search became expensive or pagination became necessary, the migration path would be adding `search` and `sort` params to `GET /clients/:id/tasks`, then moving the same view-state controls to server-backed queries without changing the UI contract.

Authentication is not implemented because the assignment focuses on task operations and analyst workflow rather than account management. In production, this would need role-based access control, protected backend routes, analyst-to-client authorization rules, and a tighter CORS policy that only permits trusted frontend origins tied to authenticated sessions.

## Assumptions

I treated email reminders, escalation workflows, audit logs, and multi-user assignment rules as out of scope so the build could stay focused on the core analyst loop: finding the right client, seeing risk immediately, and closing tasks quickly. I also assumed one shared internal workspace rather than a full tenant-aware product, which is why there is no login flow, invitation system, or granular permission model in this version.
