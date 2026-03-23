import { todayKey } from '../src/shared/date.js';
import { parseClientId, parseStatusUpdate, parseTaskCreation, parseTaskFilters } from './validation.js';
import { respondWithError } from './http.js';

export function createRouteHandlers(dataSource) {
  return {
    async getHealth(_request, response) {
      response.json({ data: { status: 'ok' } });
    },

    async getClients(_request, response) {
      const comparedTo = todayKey();
      const clients = await dataSource.listClients(comparedTo);
      response.json({ data: clients });
    },

    async getClientTasks(request, response) {
      const clientId = parseClientId(request.params.id);
      const filters = parseTaskFilters(request.query);
      const comparedTo = todayKey();
      const client = await dataSource.getClientById(clientId);

      if (!client) {
        return respondWithError(response, 404, 'client_not_found', 'The requested client was not found.');
      }

      const tasks = await dataSource.listTasksByClient(clientId, filters, comparedTo);
      response.json({
        data: tasks,
        meta: {
          total: tasks.length,
          filters,
        },
      });
    },

    async createTask(request, response) {
      const clientId = parseClientId(request.params.id);
      const payload = parseTaskCreation(request.body);
      const comparedTo = todayKey();
      const client = await dataSource.getClientById(clientId);

      if (!client) {
        return respondWithError(response, 404, 'client_not_found', 'The requested client was not found.');
      }

      const task = await dataSource.createTask(clientId, payload, comparedTo);
      response.status(201).json({ data: task });
    },

    async updateTaskStatus(request, response) {
      const taskId = parseClientId(request.params.id);
      const payload = parseStatusUpdate(request.body);
      const comparedTo = todayKey();
      const existingTask = await dataSource.getTaskById(taskId, comparedTo);

      if (!existingTask) {
        return respondWithError(response, 404, 'task_not_found', 'The requested task was not found.');
      }

      const task = await dataSource.updateTaskStatus(taskId, payload.status, comparedTo);
      response.json({ data: task });
    },
  };
}
