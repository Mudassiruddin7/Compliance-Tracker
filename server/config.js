import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.join(__dirname, '..');
const defaultDataDirectory = path.join(projectRoot, 'data');

export function resolveDatabasePath() {
  const configuredPath = process.env.DATABASE_PATH?.trim();

  if (configuredPath) {
    fs.mkdirSync(path.dirname(configuredPath), { recursive: true });
    return configuredPath;
  }

  fs.mkdirSync(defaultDataDirectory, { recursive: true });
  return path.join(defaultDataDirectory, 'compliance-tracker.db');
}

export function getAllowedOrigins() {
  const configuredOrigins = process.env.ALLOWED_ORIGIN?.trim();

  if (!configuredOrigins) {
    return [];
  }

  return configuredOrigins
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}
