import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { writeFileSync, unlinkSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  PostgreSqlContainer,
  type StartedPostgreSqlContainer,
} from '@testcontainers/postgresql';
import { spawn, type ChildProcess } from 'node:child_process';

const execFileAsync = promisify(execFile);

export const DEV_DB_LABEL = 'com.gitops-demo.dev-db';
export const envFilePath = resolve(__dirname, '..', '.env.development.local');
export const appRoot = resolve(__dirname, '..');
export const API_PORT = 3000;

export async function removeLabeledContainers(): Promise<void> {
  const filters = [
    [`label=${DEV_DB_LABEL}=true`],
    // Catch leftovers from earlier runs (before we added our own label)
    ['label=org.testcontainers=true', 'ancestor=postgres:16-alpine'],
  ];

  const ids = new Set<string>();
  for (const filter of filters) {
    try {
      const args = ['ps', '-aq'];
      for (const f of filter) {
        args.push('--filter', f);
      }
      const { stdout } = await execFileAsync('docker', args);
      for (const id of stdout
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)) {
        ids.add(id);
      }
    } catch {
      // ignore filter failures
    }
  }

  for (const id of ids) {
    try {
      await execFileAsync('docker', ['rm', '-f', id]);
      console.log(`Removed leftover container ${id}`);
    } catch (error) {
      console.warn(`Could not remove container ${id}:`, error);
    }
  }
}

export async function freePort(port: number): Promise<void> {
  if (process.platform === 'win32') {
    try {
      const { stdout } = await execFileAsync('netstat', ['-ano', '-p', 'tcp']);
      const pids = new Set<string>();
      // Locale-independent: match ":3000 ... <pid>" on lines that look like listeners
      // (English LISTENING / German ABHÖREN / etc.)
      for (const line of stdout.split(/\r?\n/)) {
        if (!line.includes(`:${port}`)) continue;
        const parts = line.trim().split(/\s+/);
        if (parts.length < 4) continue;
        // TCP  local  foreign  state  pid
        const local = parts[1] ?? '';
        const pid = parts[parts.length - 1];
        if (!local.endsWith(`:${port}`)) continue;
        if (pid && pid !== '0' && /^\d+$/.test(pid)) {
          pids.add(pid);
        }
      }
      for (const pid of pids) {
        await execFileAsync('taskkill', ['/PID', pid, '/T', '/F']);
        console.log(`Freed port ${port} (killed PID ${pid})`);
      }
    } catch {
      // nothing listening or already free
    }
    return;
  }

  try {
    const { stdout } = await execFileAsync('lsof', [
      '-ti',
      `tcp:${port}`,
      `-sTCP:LISTEN`,
    ]);
    for (const pid of stdout.split(/\s+/).filter(Boolean)) {
      await execFileAsync('kill', ['-9', pid]);
      console.log(`Freed port ${port} (killed PID ${pid})`);
    }
  } catch {
    // nothing listening
  }
}

export async function startDevDatabase(): Promise<StartedPostgreSqlContainer> {
  await removeLabeledContainers();

  if (existsSync(envFilePath)) {
    unlinkSync(envFilePath);
  }

  console.log('Starting PostgreSQL via Testcontainers...');

  const container = await new PostgreSqlContainer('postgres:16-alpine')
    .withDatabase('products')
    .withUsername('postgres')
    .withPassword('postgres')
    .withLabels({ [DEV_DB_LABEL]: 'true' })
    .start();

  const envContents = [
    `PORT=${API_PORT}`,
    `DB_HOST=${container.getHost()}`,
    `DB_PORT=${container.getMappedPort(5432)}`,
    `DB_USER=${container.getUsername()}`,
    `DB_PASSWORD=${container.getPassword()}`,
    `DB_NAME=${container.getDatabase()}`,
    '',
  ].join('\n');

  writeFileSync(envFilePath, envContents, 'utf8');

  console.log('DB ready');
  console.log(`  host: ${container.getHost()}`);
  console.log(`  port: ${container.getMappedPort(5432)}`);
  console.log(`  database: ${container.getDatabase()}`);
  console.log(`  Wrote connection settings to ${envFilePath}`);

  return container;
}

export async function stopDevDatabase(
  container: StartedPostgreSqlContainer | undefined,
): Promise<void> {
  if (existsSync(envFilePath)) {
    unlinkSync(envFilePath);
  }
  if (!container) {
    return;
  }
  console.log('Stopping PostgreSQL container...');
  await container.stop();
}

export function killProcessTree(child: ChildProcess): Promise<void> {
  return new Promise((resolveKill) => {
    if (!child.pid) {
      resolveKill();
      return;
    }
    if (process.platform === 'win32') {
      execFile('taskkill', ['/PID', String(child.pid), '/T', '/F'], () =>
        resolveKill(),
      );
      return;
    }
    child.kill('SIGTERM');
    const timer = setTimeout(() => {
      child.kill('SIGKILL');
      resolveKill();
    }, 3000);
    child.once('exit', () => {
      clearTimeout(timer);
      resolveKill();
    });
  });
}

export function spawnNestWatch(): ChildProcess {
  const nestBin = resolve(
    appRoot,
    'node_modules',
    '@nestjs',
    'cli',
    'bin',
    'nest.js',
  );
  return spawn(process.execPath, [nestBin, 'start', '--watch'], {
    cwd: appRoot,
    stdio: 'inherit',
    env: process.env,
  });
}
