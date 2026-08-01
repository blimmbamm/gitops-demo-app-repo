import {
  PostgreSqlContainer,
  type StartedPostgreSqlContainer,
} from '@testcontainers/postgresql';
import { createAppDataSource } from '../../src/data-source';

export type TestPostgres = {
  container: StartedPostgreSqlContainer;
};

async function startPostgresContainer(): Promise<StartedPostgreSqlContainer> {
  return new PostgreSqlContainer('postgres:16-alpine')
    .withDatabase('products')
    .withUsername('postgres')
    .withPassword('postgres')
    .start();
}

function applyDbEnv(container: StartedPostgreSqlContainer): void {
  process.env.DB_HOST = container.getHost();
  process.env.DB_PORT = String(container.getMappedPort(5432));
  process.env.DB_USER = container.getUsername();
  process.env.DB_PASSWORD = container.getPassword();
  process.env.DB_NAME = container.getDatabase();
  process.env.SEED_DEV_DATA = 'false';
}

/**
 * Starts Postgres via Testcontainers and applies connection settings to
 * process.env (no env files). Call before creating Nest/TypeORM modules.
 * Uses TYPEORM_SYNCHRONIZE=true (schema from entities).
 */
export async function startTestPostgres(): Promise<TestPostgres> {
  const container = await startPostgresContainer();
  applyDbEnv(container);
  process.env.TYPEORM_SYNCHRONIZE = 'true';
  return { container };
}

/**
 * Starts Postgres, applies migrations with synchronize off, then returns.
 * Mimics staging/prod schema path (migrations only).
 */
export async function startMigratedTestPostgres(): Promise<TestPostgres> {
  const container = await startPostgresContainer();
  applyDbEnv(container);
  process.env.TYPEORM_SYNCHRONIZE = 'false';

  const dataSource = createAppDataSource();
  await dataSource.initialize();
  try {
    await dataSource.runMigrations();
  } finally {
    await dataSource.destroy();
  }

  return { container };
}

export async function stopTestPostgres(
  postgres: TestPostgres | undefined,
): Promise<void> {
  if (!postgres) {
    return;
  }
  await postgres.container.stop();
}
