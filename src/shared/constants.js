export const CATEGORY_OPTIONS = [
  { value: 'tax', label: 'Tax' },
  { value: 'regulatory', label: 'Regulatory' },
  { value: 'payroll', label: 'Payroll' },
  { value: 'secretarial', label: 'Secretarial' },
  { value: 'audit', label: 'Audit' },
];

export const PRIORITY_OPTIONS = [
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];

export const TASK_SORT_OPTIONS = [
  { value: 'due_date_asc', label: 'Due date: earliest first' },
  { value: 'due_date_desc', label: 'Due date: latest first' },
  { value: 'priority_desc', label: 'Priority: high to low' },
  { value: 'title_asc', label: 'Title: A to Z' },
];

export const TASK_STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
];

export const FILTER_STATUS_OPTIONS = [
  ...TASK_STATUS_OPTIONS,
  { value: 'overdue', label: 'Overdue' },
];

export const CATEGORY_VALUES = CATEGORY_OPTIONS.map((option) => option.value);
export const PRIORITY_VALUES = PRIORITY_OPTIONS.map((option) => option.value);
export const TASK_STATUS_VALUES = TASK_STATUS_OPTIONS.map((option) => option.value);
export const FILTER_STATUS_VALUES = FILTER_STATUS_OPTIONS.map((option) => option.value);

export const CATEGORY_LABELS = Object.fromEntries(
  CATEGORY_OPTIONS.map((option) => [option.value, option.label]),
);

export const PRIORITY_LABELS = Object.fromEntries(
  PRIORITY_OPTIONS.map((option) => [option.value, option.label]),
);

export const TASK_STATUS_LABELS = Object.fromEntries(
  TASK_STATUS_OPTIONS.map((option) => [option.value, option.label]),
);

export const FILTER_STATUS_LABELS = Object.fromEntries(
  FILTER_STATUS_OPTIONS.map((option) => [option.value, option.label]),
);

export const PRIORITY_RANK = {
  high: 3,
  medium: 2,
  low: 1,
};
