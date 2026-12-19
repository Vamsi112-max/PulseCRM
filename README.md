# PulseCRM

A compact CRM with a React frontend and a Node.js/TypeScript/PostgreSQL backend. The top bar switches instantly between the normal CRM and a terminal-style backend inspector.

## Structure

```text
PulseCRM/
├── backend/
│   ├── schema.sql
│   ├── src/
│   │   ├── controllers/
│   │   ├── db/
│   │   ├── dev/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── schemas/
│   │   └── services/
│   └── .env.example
├── frontend/
│   └── src/
│       ├── api/
│       ├── components/
│       ├── hooks/
│       └── views/
└── docker-compose.yml
```

## Prerequisites

- Node.js 20+
- PostgreSQL 16+ (or Docker)

## Setup

1. Start PostgreSQL:

   ```powershell
   docker compose up -d
   ```

2. Configure and install the backend:

   ```powershell
   cd backend
   Copy-Item .env.example .env
   npm install
   npm run seed
   npm run dev
   ```

   The seed drops/recreates the PulseCRM tables and inserts 3 companies, 5 contacts, 8 deals, and varied activity dates.

3. In another terminal, start the frontend:

   ```powershell
   cd frontend
   npm install
   npm run dev
   ```

Open `http://localhost:5173`. The frontend URL hash is `#frontend` or `#backend`.

## Commands

Backend:

```powershell
cd backend
npm run dev       # TypeScript watch server on :4000
npm run build     # strict TypeScript build
npm run seed      # reset and seed PostgreSQL
npm start         # run compiled dist/server.js
```

Frontend:

```powershell
cd frontend
npm run dev       # Vite dev server on :5173
npm run build     # type-check and production build
npm run preview   # preview the production build
```

## Sample curl requests

```powershell
curl http://localhost:4000/companies

curl -Method Post http://localhost:4000/contacts `
  -Headers @{ "Content-Type" = "application/json" } `
  -Body '{"company_id":"11111111-1111-4111-8111-111111111111","first_name":"Jane","last_name":"Doe","email":"jane@example.com"}'

curl -Method Patch http://localhost:4000/deals/d1111111-1111-4111-8111-111111111111/stage `
  -Headers @{ "Content-Type" = "application/json" } `
  -Body '{"stage":"won"}'

curl "http://localhost:4000/insights/stale-deals?days=7"
curl http://localhost:4000/dev/requests
curl http://localhost:4000/dev/tables
curl http://localhost:4000/dev/schema
```

## Inspector behavior

Every business request is recorded in an in-memory 100-entry ring buffer. SQL is attached to the current request using `AsyncLocalStorage`. `/dev` calls are excluded. The backend view receives live updates through SSE and displays request bodies, response bodies, SQL text/parameters/timing, flow steps, database rows, and endpoint try-it calls.

## Scope tradeoffs

- The inspector uses an in-memory ring buffer, not persistent request history.
- Schema and table introspection are read-only; the endpoint explorer uses the browser fetch API.
- The frontend uses plain CSS and a compact in-view form rather than a component library.
- The seed script resets the database for predictable local demos.
- Pagination is implemented on deal lists; company/contact lists remain simple.
- Authentication and multi-tenant isolation are intentionally omitted for the 90-minute scope.
