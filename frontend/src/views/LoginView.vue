<script setup>
import { reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { getErrorMessage } from '../utils/format';

const auth = useAuthStore();
const router = useRouter();
const route = useRoute();

const form = reactive({ email: '', password: '' });
const error = ref('');
const loading = ref(false);

const demoAccounts = [
  { label: 'Admin', email: 'admin@example.com', password: 'Admin@123' },
  { label: 'Manager', email: 'manager@example.com', password: 'Manager@123' },
  { label: 'User', email: 'user@example.com', password: 'User@123' },
];

function fill(account) {
  form.email = account.email;
  form.password = account.password;
}

async function submit() {
  error.value = '';
  loading.value = true;
  try {
    await auth.login(form);
    const redirect = route.query.redirect;
    router.push(typeof redirect === 'string' && redirect.startsWith('/') ? redirect : { name: 'dashboard' });
  } catch (err) {
    error.value = getErrorMessage(err);
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="auth-wrap">
    <div class="card auth-card">
      <h1>TaskPortal</h1>
      <p class="muted">Sign in to manage your tasks.</p>

      <div v-if="error" class="alert alert-error">{{ error }}</div>

      <form @submit.prevent="submit">
        <div class="form-group">
          <label for="email">Email</label>
          <input id="email" v-model="form.email" type="email" required autocomplete="username" />
        </div>
        <div class="form-group">
          <label for="password">Password</label>
          <input id="password" v-model="form.password" type="password" required autocomplete="current-password" />
        </div>
        <button class="btn btn-primary btn-block" :disabled="loading">
          {{ loading ? 'Signing in...' : 'Sign in' }}
        </button>
      </form>

      <p class="muted" style="margin-top: 1rem">
        No account? <RouterLink to="/register">Create one</RouterLink>
      </p>

      <div class="demo-box">
        <span class="muted">Demo accounts (run <code>npm run seed</code> first):</span>
        <div class="demo-list">
          <button v-for="a in demoAccounts" :key="a.label" type="button" class="btn btn-sm" @click="fill(a)">
            {{ a.label }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
