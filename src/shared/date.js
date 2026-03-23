const DAY_IN_MS = 24 * 60 * 60 * 1000;

export function toDateInputValue(date) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export function todayKey(now = new Date()) {
  return toDateInputValue(now);
}

export function isValidDateKey(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split('-').map(Number);
  const candidate = new Date(Date.UTC(year, month - 1, day));

  return (
    candidate.getUTCFullYear() === year &&
    candidate.getUTCMonth() === month - 1 &&
    candidate.getUTCDate() === day
  );
}

export function dateKeyToUtc(value) {
  const [year, month, day] = value.split('-').map(Number);
  return Date.UTC(year, month - 1, day);
}

export function differenceInDays(dateKey, comparedTo = todayKey()) {
  return Math.round((dateKeyToUtc(dateKey) - dateKeyToUtc(comparedTo)) / DAY_IN_MS);
}

export function isOverdue(dueDate, status, comparedTo = todayKey()) {
  return status !== 'completed' && dueDate < comparedTo;
}

export function formatDate(value, locale = 'en-IN') {
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${value}T00:00:00`));
}

export function describeDueDate(dueDate, comparedTo = todayKey()) {
  const delta = differenceInDays(dueDate, comparedTo);

  if (delta === 0) {
    return 'Due today';
  }

  if (delta === 1) {
    return 'Due tomorrow';
  }

  if (delta > 1) {
    return `Due in ${delta} days`;
  }

  if (delta === -1) {
    return '1 day overdue';
  }

  return `${Math.abs(delta)} days overdue`;
}
