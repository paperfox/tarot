// import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// https://vitejs.dev/config/
export default defineConfig({
  base: '',
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./vitest-setup.js'],
  },
  // build: {
  //   commonjsOptions: { include: [] },
  // },
  // optimizeDeps: {
  //   disabled: false,
  // },
});
