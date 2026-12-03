import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  timeout: 60000,
  workers: 1,
  use: { actionTimeout: 8000, baseURL: process.env.TIENDA_URL || 'http://127.0.0.1:5173', channel: 'chrome' },
});
