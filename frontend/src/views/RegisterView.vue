<script setup>
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { getErrorMessage } from '../utils/format';

const auth = useAuthStore();
const router = useRouter();

const form = reactive({ name: '', email: '', password: '' });
const error = ref('');
const loading = ref(false);

async function submit() {
  error.value = '';
  loading.value = true;
  try {
    await auth.register(form);
    router.push({ name: 'dashboard' });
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
      <h1>Create account</h1>
      <p class="muted">New accounts get the <strong>user</strong> role. An admin can promote you later.</p>

      <div v-if="error" class="alert alert-error">{{ error }}</div>

      <form @submit.prevent="submit">
        <div class="form-group">
          <label for="name">Name</label>
          <input id="name" v-model="form.name" required maxlength="60" />
        </div>
        <div class="form-group">
          <label for="email">Email</label>
          <input id="email" v-model="form.email" type="email" required autocomplete="username" />
        </div>
        <div class="form-group">
          <label for="password">Password (min 6 characters)</label>
          <input id="password" v-model="form.password" type="password" required minlength="6" autocomplete="new-password" />
        </div>
        <button class="btn btn-primary btn-block" :disabled="loading">
          {{ loading ? 'Creating...' : 'Register' }}
        </button>
      </form>

      <p class="muted" style="margin-top: 1rem">
        Already registered? <RouterLink to="/login">Sign in</RouterLink>
      </p>
    </div>
  </div>
</template>
