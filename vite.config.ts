import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [sveltekit()],
  resolve: {
    conditions: ['browser']
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./vitest-setup.ts'],
    // Without this, the compiled copies under dist/ are collected and run as well.
    include: ['src/**/*.{test,spec}.{js,ts}']
  }
});
