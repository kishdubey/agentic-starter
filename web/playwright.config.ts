import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  use: { ...devices['Desktop Chrome'] },
  webServer: {
    command: 'node scripts/start-e2e.mjs',
    wait: { stdout: /Local:\s+(?<starter_e2e_origin>http:\/\/127\.0\.0\.1:\d+)[\s\S]*?Ready in/ },
  },
});
