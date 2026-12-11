<script setup>
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import AppBadge from './AppBadge.vue';

const auth = useAuthStore();
const router = useRouter();

function logout() {
  auth.logout();
  router.push({ name: 'login' });
}
</script>

<template>
  <header class="navbar">
    <div class="navbar-inner">
      <span class="brand">TaskPortal</span>

      <nav class="nav-links">
        <RouterLink to="/dashboard">Dashboard</RouterLink>
        <RouterLink to="/tasks">Tasks</RouterLink>
        <!-- Menu items are shown only to roles that may open them -->
        <RouterLink v-if="auth.isAdmin" to="/users">Users</RouterLink>
      </nav>

      <div class="nav-user">
        <span class="name">{{ auth.user?.name }}</span>
        <AppBadge :text="auth.role" :kind="auth.role" />
        <button class="btn btn-sm" @click="logout">Logout</button>
      </div>
    </div>
  </header>
</template>
