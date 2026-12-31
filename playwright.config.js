import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/browser',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    ...devices['Desktop Chrome'],
    // Fixed so that dates and times are the same on every computer.
    locale: 'en-US',
    timezoneId: 'America/New_York',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'source',
      use: { baseURL: 'http://127.0.0.1:4173/' },
    },
  ],
  webServer: [
    {
      command: 'npx http-server . -a 127.0.0.1 -p 4173 -c-1 -s',
      url: 'http://127.0.0.1:4173/',
      reuseExistingServer: false,
    },
  ],
});
