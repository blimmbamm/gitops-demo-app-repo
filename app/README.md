# Product API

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
npm run test:e2e         # HTTP API against Testcontainers Postgres (synchronize)
npm run test:migration   # HTTP CRUD after migration:run only (no synchronize)
npm run test:all         # unit → integration → e2e → migration
```

Unit tests run without Docker. Integration, e2e, and migration suites start their own Postgres containers via Testcontainers (Docker required). They set `DB_*` in-process and force `SEED_DEV_DATA=false`, so they do not touch `.env.development.local` and can run alongside `npm run dev`.

`test:migration` applies TypeORM migrations to an empty database with `TYPEORM_SYNCHRONIZE=false`, then boots the API and runs a CRUD smoke test. That matches the staging/prod schema path and is included in PR CI via `test:all`.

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
| `npm run test:e2e` | E2E tests (Docker / Testcontainers, synchronize) |
| `npm run test:migration` | Migration-path CRUD (Docker, migrations only) |
| `npm run test:all` | Run unit, integration, e2e, and migration sequentially |
| `npm run migration:show` | Show migration status |
| `npm run migration:run` | Run pending TypeORM migrations |
| `npm run migration:revert` | Revert last TypeORM migration |
| `npm run migration:generate` | Generate migration from entity changes |

## Environment

See [`.env.example`](.env.example). For local work, prefer `npm run db:start` / `npm run dev`, which generate `.env.development.local` automatically (including `TYPEORM_SYNCHRONIZE=true`).

`SEED_DEV_DATA=true` (set by the Dev-DB scripts) loads a few sample products after TypeORM creates the schema. Leave this unset or `false` in automated tests so Testcontainers-based suites stay empty unless a test inserts its own fixtures.

`TYPEORM_SYNCHRONIZE=true` is for local/Testcontainers only. Staging and production must keep it unset/`false` and apply schema via migrations.

Database connection settings are always supplied at runtime via `DB_*` env vars. They are **not** baked into the container image, so the same image can target local, staging, or production databases.

## Staging / production databases

Persistent Postgres instances that simulate managed DBs outside Kubernetes live in [`../databases`](../databases). See that README for Compose setup (`postgres-staging` on host port `5433`, `postgres-prod` on `5434`).

## Migrations (TypeORM)

Schema for staging/prod is versioned under `src/migrations/` and applied with the TypeORM CLI (not NestJS). Local/test still uses `synchronize` via `TYPEORM_SYNCHRONIZE=true`.

```bash
cd app

# Against staging (PowerShell) — use credentials from databases/.env
$env:DB_HOST="localhost"
$env:DB_PORT="5433"
$env:DB_USER="staging"
$env:DB_PASSWORD="staging_secret_change_me"
$env:DB_NAME="products"
npm run migration:run
```

| Script | Description |
|--------|-------------|
| `npm run migration:show` | List pending / executed migrations |
| `npm run migration:run` | Apply pending migrations |
| `npm run migration:revert` | Revert the last migration |
| `npm run migration:generate -- src/migrations/Name` | Generate a migration from entity diff (needs a live DB) |

## Docker

Build a production image from `app/`:

```bash
cd app
docker build -t products-api:local .
```

Run it against a Postgres instance (for example the Dev-DB from `npm run db:start`). On Docker Desktop, use `host.docker.internal` to reach services on the host. Copy `DB_*` from `.env.development.local` (or `.env.example`):

```bash
docker run --rm -p 3000:3000 \
  -e DB_HOST=host.docker.internal \
  -e DB_PORT=<port-from-env> \
  -e DB_USER=postgres \
  -e DB_PASSWORD=postgres \
  -e DB_NAME=products \
  -e SEED_DEV_DATA=false \
  products-api:local
```

Then smoke-test as usual against [http://localhost:3000](http://localhost:3000).

### Image registry and tags

Deployable images are published to **GitHub Container Registry (GHCR)**, not as GitHub Actions artifacts:

- Image: `ghcr.io/<owner>/<repo>/products-api`
- Example: `ghcr.io/robin/gitops-demo/products-api`

| Tag | Meaning |
|-----|---------|
| `sha-<full-git-sha>` | Immutable build from that commit (use this for GitOps pins) |
| `main` | Floating tag for the latest successful build on `main` |

There is no `latest` tag. Pull requests only **build** the image (no push). Merges to `main` **build and push** both tags above.

After the first publish, the package appears under the repo’s **Packages** on GitHub. To pull a private package locally:

```bash
echo $CR_PAT | docker login ghcr.io -u USERNAME --password-stdin
docker pull ghcr.io/<owner>/<repo>/products-api:main
```

Use a PAT (or `gh auth token`) with `read:packages`.
