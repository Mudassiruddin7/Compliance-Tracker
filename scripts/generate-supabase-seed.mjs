import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildSeedData } from '../server/seed.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const outputPath = path.join(__dirname, '..', 'supabase', 'seed.sql');

function escapeSql(value) {
  return value.replaceAll("'", "''");
}

function toSqlString(value) {
  return `'${escapeSql(value)}'`;
}

const { clients, tasks } = buildSeedData();

const clientRows = clients
  .map(
    (client) =>
      `  (${client.id}, ${toSqlString(client.companyName)}, ${toSqlString(client.country)}, ${toSqlString(client.entityType)})`,
  )
  .join(',\n');

const taskRows = tasks
  .map(
    (task) =>
      `  (${task.clientId}, ${toSqlString(task.title)}, ${toSqlString(task.description)}, ${toSqlString(task.category)}, ${toSqlString(task.dueDate)}, ${toSqlString(task.status)}, ${toSqlString(task.priority)})`,
  )
  .join(',\n');

const sql = `TRUNCATE TABLE tasks, clients RESTART IDENTITY CASCADE;

INSERT INTO clients (id, company_name, country, entity_type)
VALUES
${clientRows};

INSERT INTO tasks (client_id, title, description, category, due_date, status, priority)
VALUES
${taskRows};

SELECT setval(pg_get_serial_sequence('clients', 'id'), COALESCE((SELECT MAX(id) FROM clients), 1), true);
SELECT setval(pg_get_serial_sequence('tasks', 'id'), COALESCE((SELECT MAX(id) FROM tasks), 1), true);
`;

fs.writeFileSync(outputPath, sql, 'utf8');
console.log(`Wrote ${outputPath}`);
