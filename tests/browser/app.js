import { test as base, expect } from '@playwright/test';

// Wednesday 11 March 2026, 9:41:30 AM in New York (the time zone set in playwright.config.js).
export const NOW = new Date('2026-03-11T09:41:30-04:00');

/**
 * `openApp` opens the site with a controllable clock and, optionally, data saved by an
 * earlier visit. Time only moves when a test calls `page.clock.runFor(...)`.
 *
 * Every test also fails if the page throws an error or one of its own files is missing.
 */
export const test = base.extend({
  openApp: async ({ page, baseURL }, use) => {
    const problems = [];
    page.on('pageerror', (error) => problems.push(`Page error: ${error.message}`));
    page.on('response', (response) => {
      const url = response.url();
      if (url.startsWith(baseURL) && response.status() >= 400 && !url.endsWith('favicon.ico')) {
        problems.push(`${response.status()} for ${url}`);
      }
    });

    // Tests must not depend on Google Fonts being reachable.
    await page.route(/fonts\.(googleapis|gstatic)\.com/, (route) => route.abort());

    await use(async ({ now = NOW, storage = {}, moveMouse = true } = {}) => {
      await page.clock.install({ time: now });
      await page.addInitScript((items) => {
        if (sessionStorage.getItem('test-seeded')) return; // keep the app's own data on reload
        sessionStorage.setItem('test-seeded', 'yes');
        for (const [key, value] of Object.entries(items)) {
          localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
        }
      }, storage);
      await page.goto('./');
      await page.clock.pauseAt(new Date(now.getTime() + 5000));
      await page.clock.setSystemTime(now);
      // Long enough for the flip clock to finish reacting to the time change above (500 ms),
      // short enough to stay within the same second.
      await page.clock.runFor(700);
      // The bottom buttons only accept clicks after the mouse has moved.
      if (moveMouse) await page.mouse.move(200, 200);
    });

    expect(problems).toEqual([]);
  },
});

export { expect };

export function readStorage(page, key) {
  return page.evaluate((k) => localStorage.getItem(k), key);
}

export async function readSettings(page) {
  return JSON.parse(await readStorage(page, 'clockSettings'));
}

export async function readTasks(page) {
  return JSON.parse(await readStorage(page, 'clockTasks'));
}
