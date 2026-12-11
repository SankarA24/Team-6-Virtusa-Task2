import { reactive } from 'vue';

// Module-level state => shared by every component that calls useToast()
const toasts = reactive([]);
let nextId = 0;

export function useToast() {
  function remove(id) {
    const index = toasts.findIndex((t) => t.id === id);
    if (index !== -1) toasts.splice(index, 1);
  }

  function show(message, type = 'success', timeout = 3000) {
    const id = ++nextId;
    toasts.push({ id, message, type });
    setTimeout(() => remove(id), timeout);
  }

  return {
    toasts,
    remove,
    show,
    success: (message) => show(message, 'success'),
    error: (message) => show(message, 'error', 4500),
  };
}
