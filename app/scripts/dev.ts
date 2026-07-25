import {
  API_PORT,
  freePort,
  killProcessTree,
  spawnNestWatch,
  startDevDatabase,
  stopDevDatabase,
} from './dev-utils';
import type { StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import type { ChildProcess } from 'node:child_process';

async function main(): Promise<void> {
  await freePort(API_PORT);

  let container: StartedPostgreSqlContainer | undefined;
  let nest: ChildProcess | undefined;
  let shuttingDown = false;

  const shutdown = async (code = 0) => {
    if (shuttingDown) {
      return;
    }
    shuttingDown = true;
    console.log('\nShutting down dev environment...');
    if (nest) {
      await killProcessTree(nest);
      nest = undefined;
    }
    try {
      await stopDevDatabase(container);
    } catch (error) {
      console.error('Error while stopping database:', error);
    }
    container = undefined;
    process.exit(code);
  };

  process.on('SIGINT', () => {
    void shutdown(0);
  });
  process.on('SIGTERM', () => {
    void shutdown(0);
  });

  container = await startDevDatabase();
  console.log('Starting NestJS in watch mode...');
  nest = spawnNestWatch();

  nest.on('exit', (code, signal) => {
    if (shuttingDown) {
      return;
    }
    console.log(
      `Nest process exited (code=${code ?? 'null'}, signal=${signal ?? 'null'})`,
    );
    void shutdown(code ?? 1);
  });
}

main().catch(async (error) => {
  console.error('Failed to start development environment:', error);
  process.exit(1);
});
