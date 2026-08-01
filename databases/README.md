# External databases (Staging & Production)

Long-lived PostgreSQL instances that simulate managed databases (e.g. AWS RDS) **outside** the Kubernetes cluster. They are separate from the ephemeral Testcontainers Postgres used for local development and automated tests under `app/`.

## What runs here

| Container | Role | Host port | Docker network |
|-----------|------|-----------|----------------|
| `postgres-staging` | Staging database | `5433` | `gitops-external` |
| `postgres-prod` | Production database | `5434` | `gitops-external` |

Both services use named volumes (`pgdata-staging`, `pgdata-prod`) and `restart: unless-stopped`, so data and containers survive reboots and a normal `docker compose down` (without `-v`).

The shared network `gitops-external` is named explicitly so a Kind node can join it later and reach these databases by container DNS name.

## Prerequisites

- Docker Desktop (or another Docker engine) with Compose v2

## Setup

```bash
cd databases
cp .env.example .env
# Edit .env and change the passwords
docker compose up -d
```

Check health:

```bash
docker compose ps
```

## Stopping and wiping

Stop containers but **keep data**:

```bash
docker compose down
```

Stop and **delete volumes** (destroys all staging/prod data):

```bash
docker compose down -v
```

## Connecting from the host

Defaults from `.env.example` (use your real `.env` values):

| Env | Host | Port | User | Database |
|-----|------|------|------|----------|
| Staging | `localhost` | `5433` | `staging` | `products` |
| Production | `localhost` | `5434` | `prod` | `products` |

Example with `psql`:

```bash
psql "postgresql://staging:staging_secret_change_me@localhost:5433/products"
psql "postgresql://prod:prod_secret_change_me@localhost:5434/products"
```

## Schema and migrations

These containers start **empty**. Schema is applied with TypeORM migrations from the Nest app (`app/`), not by Compose init scripts.

From `app/`, point `DB_*` at the target database, then run:

```bash
cd app
# Staging example (PowerShell)
$env:DB_HOST="localhost"
$env:DB_PORT="5433"
$env:DB_USER="staging"
$env:DB_PASSWORD="staging_secret_change_me"
$env:DB_NAME="products"
npm run migration:run
```

See [`app/README.md`](../app/README.md) for migration commands and how local/test still uses `TYPEORM_SYNCHRONIZE`.

## Out of scope (for now)

- Backups / HA
- Attaching Kind to `gitops-external`
- Automatic migrations from Kubernetes jobs
