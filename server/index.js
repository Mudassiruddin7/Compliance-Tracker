import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import cors from 'cors';
import express from 'express';

import db from './db.js';
import { getAllowedOrigins } from './config.js';
import { parseClientId, parseStatusUpdate, parseTaskCreation, parseTaskFilters } from './validation.js';
import {
  CATEGORY_LABELS,
  PRIORITY_LABELS,
  TASK_STATUS_LABELS,
} from '../src/shared/constants.js';
import { isOverdue, todayKey } from '../src/shared/date.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.join(__dirname, '..');
const distDirectory = path.join(projectRoot, 'dist');

const app = express();
const allowedOrigins = getAllowedOrigins();

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(null, false);
    },
  }),
);

app.use(express.json());

function respondWithError(response, statusCode, code, message, details) {
  response.status(statusCode).json({
    error: {
      code,
      message,
      ...(details ? { details } : {}),
    },
  });
}

function mapTask(row, comparedTo = todayKey()) {
  const overdue = isOverdue(row.dueDate, row.status, comparedTo);
  const effectiveStatus = overdue ? 'overdue' : row.status;

  return {
    id: row.id,
    clientId: row.clientId,
    title: row.title,
    description: row.description,
    category: row.category,
    categoryLabel: CATEGORY_LABELS[row.category],
    dueDate: row.dueDate,
    status: row.status,
    statusLabel: TASK_STATUS_LABELS[row.status],
    effectiveStatus,
    effectiveStatusLabel: overdue ? 'Overdue' : TASK_STATUS_LABELS[row.status],
    priority: row.priority,
    priorityLabel: PRIORITY_LABELS[row.priority],
    isOverdue: overdue,
    updatedAt: row.updatedAt,
    createdAt: row.createdAt,
  };
}

function getClientById(clientId) {
  return db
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
}

function getTaskById(taskId) {
  return db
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
}

function wrapRoute(handler) {
  return (request, response, next) => {
    try {
      handler(request, response, next);
    } catch (error) {
      next(error);
    }
  };
}

app.get(
  '/health',
  wrapRoute((_request, response) => {
    response.json({ data: { status: 'ok' } });
  }),
);

app.get(
  '/clients',
  wrapRoute((_request, response) => {
    const comparedTo = todayKey();
    const clients = db
      .prepare(
        `
          SELECT
            c.id,
            c.company_name AS companyName,
            c.country,
            c.entity_type AS entityType,
            COUNT(t.id) AS taskCount,
            COALESCE(SUM(CASE WHEN t.status <> 'completed' THEN 1 ELSE 0 END), 0) AS openTaskCount,
            COALESCE(SUM(CASE WHEN t.due_date < ? AND t.status <> 'completed' THEN 1 ELSE 0 END), 0) AS overdueTaskCount,
            MIN(CASE WHEN t.status <> 'completed' THEN t.due_date END) AS nextDueDate
          FROM clients c
          LEFT JOIN tasks t ON t.client_id = c.id
          GROUP BY c.id
          ORDER BY c.company_name COLLATE NOCASE ASC
        `,
      )
      .all(comparedTo);

    response.json({ data: clients });
  }),
);

app.get(
  '/clients/:id/tasks',
  wrapRoute((request, response) => {
    const clientId = parseClientId(request.params.id);
    const filters = parseTaskFilters(request.query);
    const client = getClientById(clientId);

    if (!client) {
      return respondWithError(response, 404, 'client_not_found', 'The requested client was not found.');
    }

    const comparedTo = todayKey();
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

    query += `
      ORDER BY
        due_date ASC,
        CASE priority
          WHEN 'high' THEN 1
          WHEN 'medium' THEN 2
          ELSE 3
        END ASC,
        title COLLATE NOCASE ASC
    `;

    const tasks = db.prepare(query).all(...parameters).map((row) => mapTask(row, comparedTo));

    response.json({
      data: tasks,
      meta: {
        total: tasks.length,
        filters,
      },
    });
  }),
);

app.post(
  '/clients/:id/tasks',
  wrapRoute((request, response) => {
    const clientId = parseClientId(request.params.id);
    const payload = parseTaskCreation(request.body);
    const client = getClientById(clientId);

    if (!client) {
      return respondWithError(response, 404, 'client_not_found', 'The requested client was not found.');
    }

    const statement = db.prepare(`
      INSERT INTO tasks (client_id, title, description, category, due_date, status, priority)
      VALUES (@clientId, @title, @description, @category, @dueDate, @status, @priority)
    `);

    const result = statement.run({
      clientId,
      title: payload.title,
      description: payload.description,
      category: payload.category,
      dueDate: payload.dueDate,
      status: payload.status,
      priority: payload.priority,
    });

    const createdTask = getTaskById(result.lastInsertRowid);

    response.status(201).json({
      data: mapTask(createdTask),
    });
  }),
);

app.patch(
  '/tasks/:id/status',
  wrapRoute((request, response) => {
    const taskId = parseClientId(request.params.id);
    const payload = parseStatusUpdate(request.body);
    const existingTask = getTaskById(taskId);

    if (!existingTask) {
      return respondWithError(response, 404, 'task_not_found', 'The requested task was not found.');
    }

    db.prepare(
      `
        UPDATE tasks
        SET status = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `,
    ).run(payload.status, taskId);

    response.json({
      data: mapTask(getTaskById(taskId)),
    });
  }),
);

app.use((request, response, next) => {
  if (
    request.path === '/health' ||
    request.path.startsWith('/clients') ||
    request.path.startsWith('/tasks')
  ) {
    return respondWithError(response, 404, 'not_found', 'The requested resource was not found.');
  }

  next();
});

if (fs.existsSync(distDirectory)) {
  app.use(express.static(distDirectory));

  app.get(/.*/, (_request, response) => {
    response.sendFile(path.join(distDirectory, 'index.html'));
  });
}

app.use((error, _request, response, _next) => {
  if (error?.name === 'ValidationError') {
    return respondWithError(
      response,
      422,
      'validation_error',
      'Please review the submitted fields and try again.',
      error.details,
    );
  }

  console.error(error);
  return respondWithError(
    response,
    500,
    'internal_error',
    'An unexpected error occurred while processing the request.',
  );
});

export { app };

const port = Number(process.env.PORT || 3001);
const shouldAutoStart = process.argv[1] ? path.resolve(process.argv[1]) === __filename : false;

if (shouldAutoStart) {
  app.listen(port, () => {
    console.log(`Compliance Tracker server listening on http://localhost:${port}`);
  });
}
