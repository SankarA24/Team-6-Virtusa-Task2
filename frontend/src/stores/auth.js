import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import api from '../api/axios';

// Pinia "setup store": written exactly like a Composition API component
export const useAuthStore = defineStore('auth', () => {
  // state
  const token = ref(localStorage.getItem('token') || '');
  const user = ref(null);

  // getters
  const isAuthenticated = computed(() => !!token.value && !!user.value);
  const role = computed(() => user.value?.role ?? null);
  const isAdmin = computed(() => role.value === 'admin');
  const isManager = computed(() => role.value === 'manager');
  const canManageTasks = computed(() => isAdmin.value || isManager.value);

  // actions
  function setSession(newToken, newUser) {
    token.value = newToken;
    user.value = newUser;
    localStorage.setItem('token', newToken);
  }

  async function login(credentials) {
    const { data } = await api.post('/auth/login', credentials);
    setSession(data.token, data.user);
  }

  async function register(details) {
    const { data } = await api.post('/auth/register', details);
    setSession(data.token, data.user);
  }

  async function fetchUser() {
    if (!token.value) return;
    try {
      const { data } = await api.get('/auth/me');
      user.value = data.user;
    } catch {
      logout();
    }
  }

  function logout() {
    token.value = '';
    user.value = null;
    localStorage.removeItem('token');
  }

  function hasRole(...roles) {
    return roles.includes(role.value);
  }

  return {
    token,
    user,
    isAuthenticated,
    role,
    isAdmin,
    isManager,
    canManageTasks,
    login,
    register,
    fetchUser,
    logout,
    hasRole,
  };
});
