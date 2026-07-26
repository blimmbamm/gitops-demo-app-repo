import {
  PostgreSqlContainer,
  type StartedPostgreSqlContainer,
} from '@testcontainers/postgresql';

export type TestPostgres = {
  container: StartedPostgreSqlContainer;
};

/**
 * Starts Postgres via Testcontainers and applies connection settings to
 * process.env (no env files). Call before creating Nest/TypeORM modules.
 */
export async function startTestPostgres(): Promise<TestPostgres> {
  const container = await new PostgreSqlContainer('postgres:16-alpine')
    .withDatabase('products')
    .withUsername('postgres')
    .withPassword('postgres')
    .start();

  process.env.DB_HOST = container.getHost();
  process.env.DB_PORT = String(container.getMappedPort(5432));
  process.env.DB_USER = container.getUsername();
  process.env.DB_PASSWORD = container.getPassword();
  process.env.DB_NAME = container.getDatabase();
  process.env.SEED_DEV_DATA = 'false';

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
