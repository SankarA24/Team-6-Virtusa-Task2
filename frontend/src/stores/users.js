import { defineStore } from 'pinia';
import { ref } from 'vue';
import api from '../api/axios';

export const useUsersStore = defineStore('users', () => {
  const users = ref([]);
  const loading = ref(false);

  async function fetchUsers() {
    loading.value = true;
    try {
      const { data } = await api.get('/users');
      users.value = data.users;
    } finally {
      loading.value = false;
    }
  }

  async function updateRole(id, role) {
    const { data } = await api.put(`/users/${id}/role`, { role });
    const index = users.value.findIndex((u) => u._id === id);
    if (index !== -1) users.value[index] = { ...users.value[index], ...data.user };
  }

  async function removeUser(id) {
    await api.delete(`/users/${id}`);
    users.value = users.value.filter((u) => u._id !== id);
  }

  return { users, loading, fetchUsers, updateRole, removeUser };
});
