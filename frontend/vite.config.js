import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5173,
    // Forward /api calls to the Express server, so no CORS setup is needed in dev
    proxy: {
      '/api': 'http://localhost:5000',
    },
  },
});
