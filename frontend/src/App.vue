<script setup>
import NavBar from './components/NavBar.vue';
import ToastHost from './components/ToastHost.vue';
import { useAuthStore } from './stores/auth';

const auth = useAuthStore();
</script>

<template>
  <NavBar v-if="auth.isAuthenticated" />
  <main :class="{ container: auth.isAuthenticated }">
    <RouterView />
  </main>
  <ToastHost />
</template>
