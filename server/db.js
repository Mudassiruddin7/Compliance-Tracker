import Database from 'better-sqlite3';

import { CATEGORY_VALUES, PRIORITY_VALUES, TASK_STATUS_VALUES } from '../src/shared/constants.js';
import { resolveDatabasePath } from './config.js';
import { buildSeedData } from './seed.js';
const databasePath = resolveDatabasePath();
const db = new Database(databasePath);

db.pragma('foreign_keys = ON');
db.pragma('journal_mode = WAL');

function toSqlList(values) {
  return values.map((value) => `'${value}'`).join(', ');
}

function createSchema(database) {
  database.exec(`
    CREATE TABLE IF NOT EXISTS clients (
      id INTEGER PRIMARY KEY,
      company_name TEXT NOT NULL,
      country TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY,
      client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL CHECK(category IN (${toSqlList(CATEGORY_VALUES)})),
      due_date TEXT NOT NULL,
      status TEXT NOT NULL CHECK(status IN (${toSqlList(TASK_STATUS_VALUES)})),
      priority TEXT NOT NULL CHECK(priority IN (${toSqlList(PRIORITY_VALUES)})),
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_tasks_client_id ON tasks(client_id);
    CREATE INDEX IF NOT EXISTS idx_tasks_due_date ON tasks(due_date);
    CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
    CREATE INDEX IF NOT EXISTS idx_tasks_category ON tasks(category);
  `);
}

function reseedDatabase(database) {
  const { clients, tasks } = buildSeedData();

  const insertClient = database.prepare(`
    INSERT INTO clients (id, company_name, country, entity_type)
    VALUES (@id, @companyName, @country, @entityType)
  `);

  const insertTask = database.prepare(`
    INSERT INTO tasks (client_id, title, description, category, due_date, status, priority)
    VALUES (@clientId, @title, @description, @category, @dueDate, @status, @priority)
  `);

  const seedTransaction = database.transaction(() => {
    database.exec('DELETE FROM tasks; DELETE FROM clients;');

    for (const client of clients) {
      insertClient.run(client);
    }

    for (const task of tasks) {
      insertTask.run(task);
    }
  });

  seedTransaction();
}

function initializeDatabase(database) {
  createSchema(database);

  const clientCount = database.prepare('SELECT COUNT(*) AS count FROM clients').get().count;
  const taskCount = database.prepare('SELECT COUNT(*) AS count FROM tasks').get().count;

  if (clientCount === 0 || taskCount === 0) {
    reseedDatabase(database);
  }
}

initializeDatabase(db);

export default db;
