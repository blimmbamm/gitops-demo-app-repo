# Product API

blabla

Small NestJS backend with TypeORM, a `Product` entity, and CRUD endpoints. Local PostgreSQL is started via [Testcontainers](https://testcontainers.com/).

## Prerequisites

- Node.js 20+ and npm
- Docker Desktop (or another Docker engine) running — required for Testcontainers
- Bash (Git Bash or WSL on Windows) for the manual curl scripts

## Setup

```bash
cd app
npm install
```

## Local development

### Option A — one command

```bash
npm run dev
```

Starts PostgreSQL via Testcontainers and the NestJS API in watch mode in a single process (so Ctrl+C stops both cleanly). Connection settings are written to `.env.development.local` (gitignored), including `SEED_DEV_DATA=true` so sample products are inserted on startup.

If a previous run left port 3000 or containers behind:

```bash
npm run cleanup
npm run dev
```

### Option B — two terminals

```bash
# Terminal 1 — keep running
npm run db:start

# Terminal 2 — after "DB ready"
npm run start:dev
```

API: [http://localhost:3000](http://localhost:3000)

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/products` | List products |
| `GET` | `/products/:id` | Get product by id |
| `POST` | `/products` | Create product |
| `PATCH` | `/products/:id` | Update product |
| `DELETE` | `/products/:id` | Delete product |

### Example body

```json
{
  "name": "Wireless Mouse",
  "description": "Ergonomic wireless mouse",
  "price": 29.99,
  "stock": 100
}
```

## Manual testing

With the API running (`npm run dev` in another terminal):

```bash
# Full create → list → get → update → delete sequence (Node, works from PowerShell)
npm run smoke

# Or bash scripts (Git Bash / WSL / Linux)
bash scripts/manual/smoke.sh
bash scripts/manual/01-create-product.sh
bash scripts/manual/02-list-products.sh
bash scripts/manual/03-get-product.sh <product-id>
bash scripts/manual/04-update-product.sh <product-id>
bash scripts/manual/05-delete-product.sh <product-id>
```

On WSL, the bash helpers resolve the Windows host automatically when `localhost` does not reach the API.

Override the base URL if needed:

```bash
BASE_URL=http://localhost:3000 npm run smoke
```

You can also exercise the same endpoints with Postman or any HTTP client.

## Automated tests

```bash
npm test                 # unit tests (no Docker)
npm run test:integration # service + TypeORM against Testcontainers Postgres
npm run test:e2e         # HTTP API against Testcontainers Postgres
npm run test:all         # unit → integration → e2e
```

Unit tests run without Docker. Integration and e2e start their own Postgres containers via Testcontainers (Docker required). They set `DB_*` in-process and force `SEED_DEV_DATA=false`, so they do not touch `.env.development.local` and can run alongside `npm run dev`.

## Scripts

| Script | Description |
|--------|-------------|
| `npm run db:start` | Start Postgres via Testcontainers |
| `npm run start:dev` | NestJS watch mode |
| `npm run dev` | DB + API together (single process) |
| `npm run cleanup` | Free port 3000 and remove leftover labeled DB containers |
| `npm run build` | Compile to `dist/` |
| `npm run start:prod` | Run compiled app |
| `npm run smoke` | Node-based smoke sequence (PowerShell-friendly) |
| `npm test` / `npm run test:unit` | Unit tests (no Docker) |
| `npm run test:integration` | Integration tests (Docker / Testcontainers) |
| `npm run test:e2e` | E2E tests (Docker / Testcontainers) |
| `npm run test:all` | Run unit, integration, and e2e sequentially |

## Environment

See [`.env.example`](.env.example). For local work, prefer `npm run db:start` / `npm run dev`, which generate `.env.development.local` automatically.

`SEED_DEV_DATA=true` (set by the Dev-DB scripts) loads a few sample products after TypeORM creates the schema. Leave this unset or `false` in automated tests so Testcontainers-based suites stay empty unless a test inserts its own fixtures.
