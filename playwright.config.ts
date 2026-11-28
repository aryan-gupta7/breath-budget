import { defineConfig, devices } from '@playwright/test';

/**
 * Three P0 tests on the mobile project (spec 11.5). CI uses Playwright's bundled Chromium;
 * set PW_CHANNEL=chrome to use an installed Google Chrome instead.
 */
const channel = process.env.PW_CHANNEL;

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 60_000,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:4173',
    timezoneId: 'Asia/Kolkata',
    ...(channel === undefined ? {} : { channel }),
  },
  projects: [
    {
      name: 'mobile',
      use: { ...devices['Pixel 7'], ...(channel === undefined ? {} : { channel }) },
    },
  ],
  webServer: {
    command: 'npm run build && npx vite preview --port 4173 --host 127.0.0.1',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
