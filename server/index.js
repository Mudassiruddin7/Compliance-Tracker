import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import cors from 'cors';
import express from 'express';

import { getAllowedOrigins } from './config.js';
import { wrapRoute, respondWithError } from './http.js';
import { createRouteHandlers } from './routes.js';
import { createSqliteDataSource } from './sqlite-data.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.join(__dirname, '..');
const distDirectory = path.join(projectRoot, 'dist');

const app = express();
const allowedOrigins = getAllowedOrigins();
const handlers = createRouteHandlers(createSqliteDataSource());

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

app.get(
  '/health',
  wrapRoute(handlers.getHealth),
);

app.get(
  '/clients',
  wrapRoute(handlers.getClients),
);

app.get(
  '/clients/:id/tasks',
  wrapRoute(handlers.getClientTasks),
);

app.post(
  '/clients/:id/tasks',
  wrapRoute(handlers.createTask),
);

app.patch(
  '/tasks/:id/status',
  wrapRoute(handlers.updateTaskStatus),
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
