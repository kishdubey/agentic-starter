import { defineConfig, devices } from '@playwright/test';

const origin = 'http://127.0.0.1:4173';

export default defineConfig({
  testDir: './e2e',
  use: { ...devices['Desktop Chrome'], baseURL: origin },
  webServer: {
    command: 'node .next/standalone/server.js',
    url: origin,
    env: { HOSTNAME: '127.0.0.1', PORT: '4173' },
  },
});
