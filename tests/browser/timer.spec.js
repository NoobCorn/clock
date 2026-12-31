import { test, expect, readSettings } from './app.js';

const units = async (page) => [
  await page.inputValue('#hoursInput'),
  await page.inputValue('#minutesInput'),
  await page.inputValue('#secondsInput'),
];

async function openTimer(page, openApp, settings = {}) {
  await openApp({ storage: { clockSettings: settings } });
  await page.click('[data-mode="timer"]');
}

test('timer mode replaces the clock and is remembered', async ({ page, openApp }) => {
  await openTimer(page, openApp);
  await expect(page.locator('#clockDisplay')).toBeHidden();
  await expect(page.locator('#timerDisplay')).toBeVisible();
  await expect(page.locator('[data-mode="timer"]')).toHaveClass(/\bactive\b/);
  await expect(page).toHaveTitle('Timer');
  expect(await units(page)).toEqual(['00', '05', '00']);
  await page.reload();
  await expect(page.locator('#timerDisplay')).toBeVisible();
});

test('plus and minus buttons stay within their limits', async ({ page, openApp }) => {
  await openTimer(page, openApp);
  await page.click('[data-unit="hours"][data-dir="1"]');
  await page.click('[data-unit="minutes"][data-dir="-1"]');
  await page.click('[data-unit="seconds"][data-dir="-1"]');
  expect(await units(page)).toEqual(['01', '04', '00']);
  expect(await readSettings(page)).toMatchObject({
    lastSetHours: 1,
    lastSetMinutes: 4,
    lastSetSeconds: 0,
  });
});

test('typed values are cleaned up', async ({ page, openApp }) => {
  await openTimer(page, openApp);
  await page.fill('#minutesInput', '75');
  await page.press('#minutesInput', 'Enter');
  await page.fill('#secondsInput', 'a7');
  await page.press('#secondsInput', 'Enter');
  expect(await units(page)).toEqual(['00', '59', '07']);
});

test('start, pause, resume and reset', async ({ page, openApp }) => {
  await openTimer(page, openApp);
  const play = page.locator('#timerPlayBtn');

  await play.click();
  await expect(play).toHaveAttribute('aria-label', 'Pause timer');
  await expect(page.locator('#minutesInput')).toBeDisabled();
  await expect(page.locator('[data-unit="hours"][data-dir="1"]')).toBeDisabled();
  await page.clock.runFor(10_100);
  expect(await units(page)).toEqual(['00', '04', '50']);
  await expect(page).toHaveTitle('Timer 00:04:50');

  await play.click();
  await expect(play).toHaveAttribute('aria-label', 'Start timer');
  await expect(page).toHaveTitle('Timer');
  await page.clock.runFor(5000);
  expect(await units(page)).toEqual(['00', '04', '50']);

  await play.click();
  await page.clock.runFor(5100);
  expect(await units(page)).toEqual(['00', '04', '45']);

  await page.click('#timerResetBtnNew');
  expect(await units(page)).toEqual(['00', '05', '00']);
  await expect(page.locator('#minutesInput')).toBeEnabled();
});

test('the ring empties as time passes', async ({ page, openApp }) => {
  await openTimer(page, openApp, { lastSetMinutes: 0, lastSetSeconds: 10 });
  const offset = () =>
    page.locator('#ringProgress').evaluate((ring) => parseFloat(ring.style.strokeDashoffset));
  expect(await offset()).toBeCloseTo(0);
  await page.click('#timerPlayBtn');
  await page.clock.runFor(5000);
  const half = Math.PI * 140;
  expect(Math.abs((await offset()) - half)).toBeLessThan(3);
});

test('a finished timer rings until reset', async ({ page, openApp }) => {
  await page.addInitScript(() => {
    window.tonesPlayed = 0;
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (...args) {
      window.tonesPlayed += 1;
      return start.apply(this, args);
    };
  });
  await openTimer(page, openApp, { lastSetMinutes: 0, lastSetSeconds: 3 });
  const tones = () => page.evaluate(() => window.tonesPlayed);

  await page.click('#timerPlayBtn');
  await page.clock.runFor(2900);
  expect(await tones()).toBe(0);
  await page.clock.runFor(200);
  await expect(page).toHaveTitle('✓ Timer Complete');
  await expect(page.locator('#timerAlarmBanner')).toBeVisible();
  await expect(page.locator('#ringProgress')).toHaveClass(/alarm-pulse/);
  expect(await units(page)).toEqual(['00', '00', '00']);

  await page.clock.runFor(1500);
  const ringing = await tones();
  expect(ringing).toBeGreaterThanOrEqual(3); // Classic Beep repeats every 700 ms

  await page.click('#timerResetBtnNew');
  await expect(page.locator('#timerAlarmBanner')).toBeHidden();
  await page.clock.runFor(3000);
  expect(await tones()).toBe(ringing);
  expect(await units(page)).toEqual(['00', '00', '03']);
});

test('alarm sound choices are shared, saved and can be previewed', async ({ page, openApp }) => {
  await openTimer(page, openApp);
  await expect(page.locator('#timerAlarmSoundSelect option')).toHaveText([
    'Classic Beep',
    'Digital Alarm',
    'Gentle Chime',
    'Bell',
    'Siren',
    'Rooster',
  ]);
  await page.selectOption('#timerAlarmSoundSelect', 'Bell');
  await expect(page.locator('#alarmSoundSelect')).toHaveValue('Bell');
  expect((await readSettings(page)).alarmSound).toBe('Bell');
  await page.click('#timerPreviewAlarmBtn');
  await page.click('#settingsBtn');
  await page.selectOption('#alarmSoundSelect', 'Siren');
  await expect(page.locator('#timerAlarmSoundSelect')).toHaveValue('Siren');
  await page.click('#previewAlarmBtn');
});

for (const viewport of [
  { width: 1280, height: 720 },
  { width: 390, height: 844 },
]) {
  test(`the ring fits a ${viewport.width}px wide screen`, async ({ page, openApp }) => {
    await page.setViewportSize(viewport);
    await openTimer(page, openApp);
    await page.clock.runFor(200);
    const box = await page.locator('.timer-ring-wrap').boundingBox();
    const expected = Math.min(viewport.width * 0.8, viewport.height * 0.68, 460);
    expect(box.width).toBeCloseTo(expected, 0);
    expect(box.height).toBeCloseTo(expected, 0);
  });
}
