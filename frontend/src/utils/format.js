export const STATUS_OPTIONS = [
  { value: 'todo', label: 'To do' },
  { value: 'in-progress', label: 'In progress' },
  { value: 'done', label: 'Done' },
];

export const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
];

export const ROLE_OPTIONS = ['admin', 'manager', 'user'];

export const labelOf = (options, value) => options.find((o) => o.value === value)?.label ?? value;

export function formatDate(date) {
  if (!date) return '—';
  return new Date(date).toLocaleDateString(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function isOverdue(task) {
  return !!task.dueDate && task.status !== 'done' && new Date(task.dueDate) < new Date();
}

export function getErrorMessage(err) {
  return err?.response?.data?.message || err?.message || 'Something went wrong';
}
