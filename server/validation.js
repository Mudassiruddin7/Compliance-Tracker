import { z } from 'zod';

import {
  CATEGORY_VALUES,
  FILTER_STATUS_VALUES,
  PRIORITY_VALUES,
  TASK_STATUS_VALUES,
} from '../src/shared/constants.js';
import { isValidDateKey, todayKey } from '../src/shared/date.js';

const idSchema = z.coerce.number().int().positive();

const queryValue = (schema) =>
  z.preprocess((value) => (Array.isArray(value) ? value[0] : value), schema);

const optionalEnum = (values) => queryValue(z.enum(values).optional());

const createTaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Title is required.')
    .max(120, 'Title must be 120 characters or fewer.'),
  description: z
    .string()
    .trim()
    .max(400, 'Description must be 400 characters or fewer.')
    .optional()
    .default(''),
  category: z.enum(CATEGORY_VALUES, {
    error: 'Select a valid category.',
  }),
  dueDate: z
    .string()
    .refine((value) => isValidDateKey(value), 'Due date must be a valid date.')
    .refine(
      (value) => value >= todayKey(),
      'Due date cannot be in the past when creating a task.',
    ),
  priority: z.enum(PRIORITY_VALUES, {
    error: 'Select a valid priority.',
  }),
  status: z
    .enum(TASK_STATUS_VALUES, {
      error: 'Select a valid status.',
    })
    .optional()
    .default('pending'),
});

const updateStatusSchema = z.object({
  status: z.enum(TASK_STATUS_VALUES, {
    error: 'Select a valid status.',
  }),
});

const taskFilterSchema = z.object({
  status: optionalEnum(FILTER_STATUS_VALUES),
  category: optionalEnum(CATEGORY_VALUES),
});

export function parseClientId(value) {
  return parseWithSchema(idSchema, value);
}

export function parseTaskCreation(payload) {
  return parseWithSchema(createTaskSchema, payload);
}

export function parseStatusUpdate(payload) {
  return parseWithSchema(updateStatusSchema, payload);
}

export function parseTaskFilters(payload) {
  return parseWithSchema(taskFilterSchema, payload);
}

function parseWithSchema(schema, payload) {
  const result = schema.safeParse(payload);

  if (result.success) {
    return result.data;
  }

  const details = {};

  for (const issue of result.error.issues) {
    const key = issue.path.join('.') || 'form';
    if (!details[key]) {
      details[key] = issue.message;
    }
  }

  const error = new Error('The request payload did not pass validation.');
  error.name = 'ValidationError';
  error.details = details;

  throw error;
}
