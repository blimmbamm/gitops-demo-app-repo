import { existsSync, unlinkSync } from 'node:fs';
import {
  API_PORT,
  envFilePath,
  freePort,
  removeLabeledContainers,
} from './dev-utils';

async function main(): Promise<void> {
  console.log('Cleaning leftover Nest / Testcontainers processes...');
  await freePort(API_PORT);
  await removeLabeledContainers();
  if (existsSync(envFilePath)) {
    unlinkSync(envFilePath);
    console.log(`Removed ${envFilePath}`);
  }
  console.log('Cleanup done.');
}

main().catch((error) => {
  console.error('Cleanup failed:', error);
  process.exit(1);
});
