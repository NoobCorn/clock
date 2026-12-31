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
      // The files as you edit them.
      name: 'source',
      use: { baseURL: 'http://127.0.0.1:4173/' },
    },
    {
      // The files that get published, under the same /clock/ path as the live website.
      name: 'published',
      use: { baseURL: 'http://127.0.0.1:4174/clock/' },
    },
  ],
  webServer: [
    {
      command: 'npx http-server . -a 127.0.0.1 -p 4173 -c-1 -s',
      url: 'http://127.0.0.1:4173/',
      reuseExistingServer: false,
    },
    {
      command: 'node scripts/build-site.js && npx http-server dist -a 127.0.0.1 -p 4174 -c-1 -s',
      url: 'http://127.0.0.1:4174/clock/',
      reuseExistingServer: false,
    },
  ],
});
