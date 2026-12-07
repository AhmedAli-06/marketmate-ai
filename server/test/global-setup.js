import { rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const databaseFile = fileURLToPath(new URL('../data/test-marketmate.db', import.meta.url));

function removeDatabase() {
  for (const suffix of ['', '-wal', '-shm']) {
    rmSync(`${databaseFile}${suffix}`, { force: true });
  }
}

/** Start every server test run from an empty database so counts are deterministic. */
export function setup() {
  removeDatabase();
}

export function teardown() {
  removeDatabase();
}
