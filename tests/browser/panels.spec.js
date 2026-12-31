import { test, expect } from './app.js';

const open = /\bopen\b/;

test('controls appear on mouse movement and fade after 5 seconds', async ({ page, openApp }) => {
  await openApp({ moveMouse: false });
  const controls = page.locator('#controls');
  const modes = page.locator('#modeControls');
  await expect(controls).not.toHaveClass(/\bvisible\b/);
  await page.mouse.move(200, 200);
  await expect(controls).toHaveClass(/\bvisible\b/);
  await page.clock.runFor(4900);
  await expect(controls).toHaveClass(/\bvisible\b/);
  await page.clock.runFor(200);
  await expect(controls).not.toHaveClass(/\bvisible\b/);
  await expect(modes).toHaveClass(/\bdimmed\b/);
});

test('settings and tasks replace each other', async ({ page, openApp }) => {
  await openApp();
  const settings = page.locator('#settingsPanel');
  const tasks = page.locator('#todoPanel');
  await page.click('#settingsBtn');
  await expect(settings).toHaveClass(open);
  await page.locator('#tasksBtn').dispatchEvent('click');
  await expect(settings).not.toHaveClass(open);
  await expect(tasks).toHaveClass(open);
  await page.locator('#settingsBtn').dispatchEvent('click');
  await expect(tasks).not.toHaveClass(open);
  await expect(settings).toHaveClass(open);
  await page.click('#closeSettings');
  await expect(settings).not.toHaveClass(open);
});

test('clicking outside closes settings but not tasks', async ({ page, openApp }) => {
  await openApp();
  await page.click('#settingsBtn');
  await page.locator('#time').dispatchEvent('click');
  await expect(page.locator('#settingsPanel')).not.toHaveClass(open);
  await page.click('#tasksBtn');
  await page.locator('#time').dispatchEvent('click');
  await expect(page.locator('#todoPanel')).toHaveClass(open);
});

test('the paper opens, tracks reading progress and closes', async ({ page, openApp }) => {
  await openApp();
  const overlay = page.locator('#paperOverlay');
  const body = page.locator('body');
  await page.click('#paperBtn');
  await expect(overlay).toHaveClass(open);
  await expect(body).toHaveCSS('overflow', 'hidden');
  await expect(page.locator('.paper-title')).toHaveText('Designing for a Calmer Start');
  await expect(page.locator('.paper-section')).toHaveCount(8);
  await expect(page.locator('.paper-section').last()).not.toHaveClass(/paper-visible/);

  const scroll = page.locator('#paperScroll');
  await scroll.evaluate((element) => element.scrollTo(0, element.scrollHeight));
  await expect(page.locator('#paperProgressBar')).toHaveAttribute('style', 'width: 100%;');
  await expect(page.locator('.paper-section').last()).toHaveClass(/paper-visible/);

  await page.keyboard.press('Escape');
  await expect(overlay).not.toHaveClass(open);
  await page.locator('#paperBtn').dispatchEvent('click');
  await expect(page.locator('#paperProgressBar')).toHaveAttribute('style', 'width: 0%;');
  await page.locator('#paperCloseBtn').dispatchEvent('click');
  await expect(overlay).not.toHaveClass(open);
  await page.locator('#paperBtn').dispatchEvent('click');
  await page.locator('#paperBackdrop').dispatchEvent('click');
  await expect(overlay).not.toHaveClass(open);
});

test('small screens show icon-only buttons and full-width panels', async ({ page, openApp }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openApp();
  await expect(page.locator('#tasksBtn span')).toBeHidden();
  await expect(page.locator('#paperBtn span')).toBeHidden();
  await expect(page.locator('#tasksBtn')).toHaveCSS('width', '50px');
  await expect(page.locator('#settingsPanel')).toHaveCSS('max-width', '100%');
});
