import {
  startDevDatabase,
  stopDevDatabase,
} from './dev-utils';
import type { StartedPostgreSqlContainer } from '@testcontainers/postgresql';

async function main(): Promise<void> {
  let container: StartedPostgreSqlContainer | undefined;
  let shuttingDown = false;

  const shutdown = async () => {
    if (shuttingDown) {
      return;
    }
    shuttingDown = true;
    console.log('\nStopping PostgreSQL container...');
    try {
      await stopDevDatabase(container);
    } catch (error) {
      console.error('Error while stopping container:', error);
    }
    process.exit(0);
  };

  process.on('SIGINT', () => {
    void shutdown();
  });
  process.on('SIGTERM', () => {
    void shutdown();
  });

  container = await startDevDatabase();
  console.log('Keep this process running. Press Ctrl+C to stop the database.');

  await new Promise<never>(() => {
    setInterval(() => undefined, 1 << 30);
  });
}

main().catch((error) => {
  console.error('Failed to start development database:', error);
  process.exit(1);
});
