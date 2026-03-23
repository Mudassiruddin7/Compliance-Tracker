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

The repo includes `.env.example`. For local development you can usually leave `VITE_API_BASE_URL` empty and let the Vite dev server talk to the local API. `ALLOWED_ORIGIN` and `DATABASE_PATH` are optional local overrides for the Express plus SQLite path. `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are only needed when running the Vercel-style serverless handlers against Supabase.

## Deployment Shape

The live deployment uses Vercel for both the frontend and the four API endpoints, with Supabase as the hosted Postgres layer behind those serverless functions. I chose this over a split Vercel plus Railway setup because it keeps the reviewer experience to a single URL, removes the need for a persistent file volume in production, and lets the deployed API keep the same clean route surface as the local Express server. The local developer experience still uses Express plus SQLite because it is faster to boot, easier to reset, and does not require any external credentials just to review or extend the app.

## Deployed Links

Frontend URL: https://compliance-tracker-mudassiruddin7s-projects.vercel.app

Backend health check: https://compliance-tracker-mudassiruddin7s-projects.vercel.app/health

## How It Works

The backend exposes four endpoints:

- `GET /clients`
- `GET /clients/:id/tasks?status=&category=`
- `POST /clients/:id/tasks`
- `PATCH /tasks/:id/status`

The frontend uses TanStack Query for fetching, cache invalidation, and optimistic inline status updates. Status and category filters are applied server-side. Task text search and sort are applied client-side on the already-filtered task list so the visible counts, stats bar, and rendered cards all reflect the same derived view.

## Tradeoffs

Overdue is treated as a derived state instead of a stored state. The database stores `pending`, `in_progress`, and `completed`, and the API computes overdue from due date plus completion state. That keeps the model from drifting into contradictions like a task being both completed and overdue, and it means analysts never have to manually set or unset overdue as a status. The tradeoff is that every place that cares about overdue has to use the same rule consistently, which is why the derivation is centralized in the response mapping layer shared by both the local Express server and the deployed Vercel functions.

SQLite is still the right local default for this assignment because it keeps setup friction low, makes the app runnable without external credentials, and lets the reviewer inspect persisted state immediately. It starts to break down when you need concurrent writers across multiple app instances, higher write throughput, or managed backups and failover by default. That is why the deployed environment uses Supabase instead of shipping the SQLite file itself to production. The migration path is intentionally incremental: the schema and route contract stay the same, while the data source swaps from SQLite locally to Supabase in production.

Filtering is intentionally split. Status and category filtering happen server-side because those are the filters that map cleanly to indexed query params and should scale with data size. Task text search and sort happen client-side on the returned task set because they are lightweight, keep the interface responsive, and were faster to ship for the current scope. If the task volume grew enough that text search became expensive or pagination became necessary, the migration path would be adding `search` and `sort` params to `GET /clients/:id/tasks`, then moving the same view-state controls to server-backed queries without changing the UI contract.

Authentication is not implemented because the assignment focuses on task operations and analyst workflow rather than account management. In production, this would need role-based access control, protected backend routes, analyst-to-client authorization rules, and a tighter CORS policy that only permits trusted frontend origins tied to authenticated sessions.

## Assumptions

I treated email reminders, escalation workflows, audit logs, and multi-user assignment rules as out of scope so the build could stay focused on the core analyst loop: finding the right client, seeing risk immediately, and closing tasks quickly. I also assumed one shared internal workspace rather than a full tenant-aware product, which is why there is no login flow, invitation system, or granular permission model in this version.
