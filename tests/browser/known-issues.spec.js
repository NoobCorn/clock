import { test, expect } from './app.js';

/*
 * Each test describes the CORRECT behaviour of a bug listed in docs/known-issues.md and is
 * marked `test.fail`: it is expected to fail for now. When the bug is fixed, Playwright
 * reports "expected to fail, but passed". Then change `test.fail(` to `test(`.
 */

test.fail('KI-1: a timer finishes while the clock is showing', async ({ page, openApp }) => {
  await openApp({ storage: { clockSettings: { lastSetMinutes: 0, lastSetSeconds: 3 } } });
  await page.click('[data-mode="timer"]');
  await page.click('#timerPlayBtn');
  await page.clock.runFor(1000);
  await page.click('[data-mode="clock"]');
  await page.clock.runFor(5000);
  await page.click('[data-mode="timer"]');
  await page.clock.runFor(1000);
  await expect(page.locator('#timerAlarmBanner')).toBeVisible({ timeout: 1000 });
});

test.fail('KI-2: reset restores the original time after a pause', async ({ page, openApp }) => {
  await openApp();
  await page.click('[data-mode="timer"]');
  await page.click('#timerPlayBtn');
  await page.clock.runFor(2000);
  await page.click('#timerPlayBtn');
  await page.locator('#secondsInput').focus();
  await page.locator('#secondsInput').blur();
  await page.click('#timerResetBtnNew');
  await expect(page.locator('#minutesInput')).toHaveValue('05', { timeout: 1000 });
});

test.fail('KI-3: tasks with due dates can be reordered', async ({ page, openApp }) => {
  await openApp({
    storage: {
      clockTasks: [
        { id: 1, name: 'First', due: '2026-03-12T16:00:00.000Z', completed: false },
        { id: 2, name: 'Second', due: '2026-03-13T16:00:00.000Z', completed: false },
      ],
      clockTasksLastClearDay: 'Wed Mar 11 2026',
    },
  });
  await page.evaluate(() => {
    const card = (id) => document.querySelector(`.task-card[data-id="${id}"]`);
    const dataTransfer = new DataTransfer();
    const options = { bubbles: true, cancelable: true, dataTransfer, clientY: -9999 };
    card(2).dispatchEvent(new DragEvent('dragstart', options));
    card(1).dispatchEvent(new DragEvent('dragover', options));
    card(1).dispatchEvent(new DragEvent('drop', options));
  });
  await expect(page.locator('.task-name')).toHaveText(['Second', 'First'], { timeout: 1000 });
});

test.fail('KI-4: the saved gradient style is highlighted', async ({ page, openApp }) => {
  await openApp({ storage: { clockSettings: { gradientOn: true, gradientStyle: 'radial' } } });
  await expect(page.locator('.gradient-option.active')).toHaveText('Radial', { timeout: 1000 });
});
