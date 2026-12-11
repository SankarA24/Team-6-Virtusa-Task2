import { defineStore } from 'pinia';
import { ref } from 'vue';
import api from '../api/axios';

export const useTasksStore = defineStore('tasks', () => {
  const tasks = ref([]);
  const stats = ref({ total: 0, todo: 0, inProgress: 0, done: 0, overdue: 0 });
  const loading = ref(false);

  async function fetchTasks(params = {}) {
    loading.value = true;
    try {
      const { data } = await api.get('/tasks', { params });
      tasks.value = data.tasks;
    } finally {
      loading.value = false;
    }
  }

  async function fetchStats() {
    const { data } = await api.get('/tasks/stats');
    stats.value = data.stats;
  }

  async function createTask(payload) {
    const { data } = await api.post('/tasks', payload);
    tasks.value.unshift(data.task);
    return data.task;
  }

  async function updateTask(id, payload) {
    const { data } = await api.put(`/tasks/${id}`, payload);
    const index = tasks.value.findIndex((t) => t._id === id);
    if (index !== -1) tasks.value[index] = data.task;
    return data.task;
  }

  async function deleteTask(id) {
    await api.delete(`/tasks/${id}`);
    tasks.value = tasks.value.filter((t) => t._id !== id);
  }

  return { tasks, stats, loading, fetchTasks, fetchStats, createTask, updateTask, deleteTask };
});
