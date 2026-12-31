import { test, expect } from './app.js';

test('nothing is visible until the saved theme is applied', async ({ page, openApp }) => {
  let release;
  const held = new Promise((resolve) => {
    release = resolve;
  });
  await page.route('**/main.js', async (route) => {
    await held;
    await route.continue();
  });
  const opened = openApp({ storage: { clockSettings: { theme: 'Ocean' } } });
  await page.waitForSelector('#time', { state: 'attached' });
  await expect(page.locator('body')).toBeHidden();
  release();
  await opened;
  await expect(page.locator('#time')).toBeVisible();
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(0, 26, 51)');
});
