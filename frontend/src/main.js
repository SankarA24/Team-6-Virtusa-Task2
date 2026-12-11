import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import router from './router';
import { useAuthStore } from './stores/auth';
import './assets/main.css';

const app = createApp(App);
app.use(createPinia());

// Restore the session (if a token is stored) BEFORE the router runs its first guard,
// so a page refresh on a protected route doesn't bounce the user to /login.
const auth = useAuthStore();
auth.fetchUser().finally(() => {
  app.use(router);
  app.mount('#app');
});
