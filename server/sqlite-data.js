import db from './db.js';
import { mapTask, normalizeClientRow, normalizeTaskRow, sortTasksForDefaultView, summarizeClients } from './models.js';

function getClientById(clientId) {
  const row = db
    .prepare(
      `
        SELECT
          id,
          company_name AS companyName,
          country,
          entity_type AS entityType
        FROM clients
        WHERE id = ?
      `,
    )
    .get(clientId);

  return row ? normalizeClientRow(row) : null;
}

function getTaskById(taskId) {
  const row = db
    .prepare(
      `
        SELECT
          id,
          client_id AS clientId,
          title,
          description,
          category,
          due_date AS dueDate,
          status,
          priority,
          created_at AS createdAt,
          updated_at AS updatedAt
        FROM tasks
        WHERE id = ?
      `,
    )
    .get(taskId);

  return row ? normalizeTaskRow(row) : null;
}

export function createSqliteDataSource() {
  return {
    async listClients(comparedTo) {
      const clients = db
        .prepare(
          `
            SELECT
              id,
              company_name AS companyName,
              country,
              entity_type AS entityType
            FROM clients
          `,
        )
        .all();

      const tasks = db
        .prepare(
          `
            SELECT
              id,
              client_id AS clientId,
              due_date AS dueDate,
              status,
              priority,
              title
            FROM tasks
          `,
        )
        .all();

      return summarizeClients(clients, tasks, comparedTo);
    },

    async getClientById(clientId) {
      return getClientById(clientId);
    },

    async listTasksByClient(clientId, filters, comparedTo) {
      const parameters = [clientId];
      let query = `
        SELECT
          id,
          client_id AS clientId,
          title,
          description,
          category,
          due_date AS dueDate,
          status,
          priority,
          created_at AS createdAt,
          updated_at AS updatedAt
        FROM tasks
        WHERE client_id = ?
      `;

      if (filters.status === 'overdue') {
        query += ` AND due_date < ? AND status <> 'completed'`;
        parameters.push(comparedTo);
      } else if (filters.status) {
        query += ` AND status = ?`;
        parameters.push(filters.status);
      }

      if (filters.category) {
        query += ` AND category = ?`;
        parameters.push(filters.category);
      }

      const rows = db.prepare(query).all(...parameters).map((row) => normalizeTaskRow(row));
      return sortTasksForDefaultView(rows).map((row) => mapTask(row, comparedTo));
    },

    async createTask(clientId, payload, comparedTo) {
      const result = db
        .prepare(
          `
            INSERT INTO tasks (client_id, title, description, category, due_date, status, priority)
            VALUES (@clientId, @title, @description, @category, @dueDate, @status, @priority)
          `,
        )
        .run({
          clientId,
          title: payload.title,
          description: payload.description,
          category: payload.category,
          dueDate: payload.dueDate,
          status: payload.status,
          priority: payload.priority,
        });

      return mapTask(getTaskById(result.lastInsertRowid), comparedTo);
    },

    async updateTaskStatus(taskId, status, comparedTo) {
      db.prepare(
        `
          UPDATE tasks
          SET status = ?, updated_at = CURRENT_TIMESTAMP
          WHERE id = ?
        `,
      ).run(status, taskId);

      const updated = getTaskById(taskId);
      return updated ? mapTask(updated, comparedTo) : null;
    },

    async getTaskById(taskId, comparedTo) {
      const task = getTaskById(taskId);
      return task ? mapTask(task, comparedTo) : null;
    },
  };
}
