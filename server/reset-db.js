import fs from 'node:fs';

import { resolveDatabasePath } from './config.js';

const databaseBase = resolveDatabasePath();

for (const suffix of ['', '-shm', '-wal']) {
  const target = `${databaseBase}${suffix}`;
  if (fs.existsSync(target)) {
    fs.unlinkSync(target);
  }
}

console.log('Database reset. Seed data will be recreated the next time the server starts.');
