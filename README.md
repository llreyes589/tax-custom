# RGB prototype (NestJS + Angular + Docker)

Prototype for the RGB Tax & More customization requirements: client-ready tax summaries,
simplified invoicing with predefined services and GST, family invoicing with payment allocation,
and a simplified job tracker.

## Layout

```
backend/     NestJS API (TypeScript, strict, class-validator, module-by-module)
frontend/    Angular app (standalone components, reactive forms)
nginx.conf   Single reverse proxy: /api/* -> backend, /* -> frontend
docker-compose.yml
```

## Run

```bash
docker compose up --build
# open http://localhost:8080
```

The API is exposed only through the proxy at `/api`, so the app needs no CORS and there is
no second origin to configure. For local development without Docker, run the backend with
`cd backend && npm run start:dev` and the frontend with `cd frontend && npm start` (dev
server proxies `/api` to `http://localhost:3000` — see `proxy.conf.json`).

## Deploy to Render

The repository includes a root `Dockerfile` and `render.yaml` for one Render web
service. The Docker image builds the Angular client, bundles it into the NestJS
application, and serves the client and API from the same origin. This is needed
because Render does not use this repository's local Docker Compose proxy.

1. Push these files to a GitHub or GitLab repository.
2. In Render, choose **New > Blueprint** and select that repository.
3. Review the `rgb-prototype` service Render detects from `render.yaml`, then
   deploy it.
4. Open the generated URL. Render checks `/api/health` during rollout.

No `PORT` variable is required: Render supplies it and the Nest server reads it.
This prototype uses in-memory data, so all invoices and jobs reset whenever the
service restarts or a new version deploys.

## Prototyping notes

- Data is in-memory (a single `StoreService`) and resets on restart. Swap it for PostgreSQL
  with migrations when moving past the prototype; the domain logic does not depend on the store.
- Only Example 1 (C001, 2026) and Example 3 (C001 2024/2025, C002 2026, C003 2026) are wired
  into data; the other requirements are modelled by the same services.
- GST is 5% throughout. The catalogue rate is data, so HST (13%) and QST can be added per
  service without code changes.
- Prices are the indicative figures from the requirements, not a quote.

## What was verified

- `tsc --noEmit` clean on both sides, `npm run build` green on the backend, `ng build` green.
- API smoke test: draft a 4-line family invoice ($175 + $8.75 GST = $183.75), issue it, pay
  $100, and confirm the allocation ($52.50 / $47.50 / $0 / $0); pay the remainder and confirm
  all lines reach `paid`; confirm an overpayment is rejected.
