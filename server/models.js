import {
  CATEGORY_LABELS,
  PRIORITY_LABELS,
  TASK_STATUS_LABELS,
} from '../src/shared/constants.js';
import { isOverdue, todayKey } from '../src/shared/date.js';

const PRIORITY_SORT = {
  high: 1,
  medium: 2,
  low: 3,
};

export function normalizeClientRow(row) {
  return {
    id: row.id,
    companyName: row.companyName ?? row.company_name,
    country: row.country,
    entityType: row.entityType ?? row.entity_type,
  };
}

export function normalizeTaskRow(row) {
  return {
    id: row.id,
    clientId: row.clientId ?? row.client_id,
    title: row.title,
    description: row.description ?? '',
    category: row.category,
    dueDate: row.dueDate ?? row.due_date,
    status: row.status,
    priority: row.priority,
    createdAt: row.createdAt ?? row.created_at,
    updatedAt: row.updatedAt ?? row.updated_at,
  };
}

export function mapTask(row, comparedTo = todayKey()) {
  const normalized = normalizeTaskRow(row);
  const overdue = isOverdue(normalized.dueDate, normalized.status, comparedTo);
  const effectiveStatus = overdue ? 'overdue' : normalized.status;

  return {
    ...normalized,
    categoryLabel: CATEGORY_LABELS[normalized.category],
    statusLabel: TASK_STATUS_LABELS[normalized.status],
    effectiveStatus,
    effectiveStatusLabel: overdue ? 'Overdue' : TASK_STATUS_LABELS[normalized.status],
    priorityLabel: PRIORITY_LABELS[normalized.priority],
    isOverdue: overdue,
  };
}

export function sortTasksForDefaultView(tasks) {
  return [...tasks].sort(
    (left, right) =>
      left.dueDate.localeCompare(right.dueDate) ||
      PRIORITY_SORT[left.priority] - PRIORITY_SORT[right.priority] ||
      left.title.localeCompare(right.title),
  );
}

export function summarizeClients(clients, tasks, comparedTo = todayKey()) {
  const tasksByClientId = new Map();

  for (const taskRow of tasks) {
    const task = normalizeTaskRow(taskRow);
    const collection = tasksByClientId.get(task.clientId) || [];
    collection.push(task);
    tasksByClientId.set(task.clientId, collection);
  }

  return clients
    .map((clientRow) => {
      const client = normalizeClientRow(clientRow);
      const clientTasks = tasksByClientId.get(client.id) || [];
      const openTasks = clientTasks.filter((task) => task.status !== 'completed');
      const overdueTasks = clientTasks.filter((task) => isOverdue(task.dueDate, task.status, comparedTo));
      const nextDueDate = sortTasksForDefaultView(openTasks)[0]?.dueDate || null;

      return {
        ...client,
        taskCount: clientTasks.length,
        openTaskCount: openTasks.length,
        overdueTaskCount: overdueTasks.length,
        nextDueDate,
      };
    })
    .sort((left, right) => left.companyName.localeCompare(right.companyName));
}
