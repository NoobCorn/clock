import { test, expect, NOW } from './app.js';

const time = '#time';

test('first visit shows the default clock', async ({ page, openApp }) => {
  await openApp();
  await expect(page.locator(time)).toHaveText('09:41:30 AM');
  await expect(page.locator('#date')).toHaveText('Wednesday, March 11');
  await expect(page).toHaveTitle('09:41:30 AM');
  await expect(page.locator('#clockDisplay')).toHaveClass('clock-display style-minimal');
  await expect(page.locator('body')).toHaveClass('font-inter');
  await expect(page.locator('#timerDisplay')).toBeHidden();
  await expect(page.locator('.progress-item.active')).toHaveCount(0);
});

test('the clock keeps ticking', async ({ page, openApp }) => {
  await openApp();
  await page.clock.runFor(3000);
  await expect(page.locator(time)).toHaveText('09:41:33 AM');
});

test('24 hour format, hidden seconds and hidden date', async ({ page, openApp }) => {
  await openApp({ now: new Date('2026-03-11T21:05:09-04:00') });
  await page.click('#settingsBtn');
  await page.selectOption('#timeFormatSelect', '24');
  await page.click('#secondsToggle');
  await page.click('#dateToggle');
  await page.clock.runFor(100);
  await expect(page.locator(time)).toHaveText('21:05');
  await expect(page.locator('#date')).toHaveText('');
  await expect(page.locator('#secondsToggle')).not.toHaveClass(/\bon\b/);
  await expect(page.locator('#dateToggle')).not.toHaveClass(/\bon\b/);
});

test('midnight and noon in 12 hour format', async ({ page, openApp }) => {
  await openApp({ now: new Date('2026-03-11T00:00:00-04:00') });
  await expect(page.locator(time)).toHaveText('12:00:00 AM');
  await page.clock.setSystemTime(new Date('2026-03-11T12:00:00-04:00'));
  await page.clock.runFor(100);
  await expect(page.locator(time)).toHaveText('12:00:00 PM');
});

for (const [zone, expected] of [
  ['Europe/London', '01:41:30 PM'],
  ['Asia/Tokyo', '10:41:30 PM'],
  ['Asia/Dubai', '05:41:30 PM'],
]) {
  test(`time zone ${zone}`, async ({ page, openApp }) => {
    await openApp();
    await page.click('#settingsBtn');
    await page.selectOption('#timezoneSelect', zone);
    await page.clock.runFor(100);
    await expect(page.locator(time)).toHaveText(expected);
  });
}

test('large style uses the same text with its own look', async ({ page, openApp }) => {
  await openApp({ storage: { clockSettings: { clockStyle: 'large' } } });
  await expect(page.locator('#clockDisplay')).toHaveClass('clock-display style-large');
  await expect(page.locator(time)).toHaveText('09:41:30 AM');
});

for (const [clock, words] of [
  ['09:00', "It's nine o'clock"],
  ['09:01', "It's one minute past nine"],
  ['09:15', "It's a quarter past nine"],
  ['09:30', "It's half past nine"],
  ['09:41', "It's nineteen minutes to ten"],
  ['12:45', "It's a quarter to one"],
  ['23:59', "It's one minute to twelve"],
]) {
  test(`word clock at ${clock}`, async ({ page, openApp }) => {
    await openApp({
      now: new Date(`2026-03-11T${clock}:00-04:00`),
      storage: { clockSettings: { clockStyle: 'word' } },
    });
    await expect(page.locator(time)).toHaveText(words);
  });
}

test('flip clock animates only the cards that change', async ({ page, openApp }) => {
  await openApp({ storage: { clockSettings: { clockStyle: 'flip' } } });
  await expect(page.locator('#fc-hr .fc-val')).toHaveText('09');
  await expect(page.locator('#fc-min .fc-val')).toHaveText('41');
  await expect(page.locator('#fc-sec .fc-val')).toHaveText('30');
  await expect(page.locator('#fc-ampm')).toHaveText('AM');
  await expect(page.locator('.flipper')).toHaveCount(0);

  await page.clock.runFor(400);
  await expect(page.locator('#fc-sec .flipper .fc-front')).toHaveText('30');
  await expect(page.locator('#fc-sec .flipper .fc-back')).toHaveText('31');
  await expect(page.locator('#fc-min .flipper')).toHaveCount(0);
  await expect(page.locator('.flipper')).toHaveCSS('animation-name', 'flip-card-anim');

  await page.clock.runFor(600);
  await expect(page.locator('.flipper')).toHaveCount(0);
  await expect(page.locator('#fc-sec .fc-val')).toHaveText('31');
});

test('flip clock rebuilds when seconds or format change', async ({ page, openApp }) => {
  await openApp({ storage: { clockSettings: { clockStyle: 'flip' } } });
  await page.click('#settingsBtn');
  await page.click('#secondsToggle');
  await page.clock.runFor(100);
  await expect(page.locator('#fc-sec')).toHaveCount(0);
  await page.click('#secondsToggle');
  await page.selectOption('#timeFormatSelect', '24');
  await page.clock.runFor(100);
  await expect(page.locator('#fc-sec')).toHaveCount(1);
  await expect(page.locator('#fc-ampm')).toHaveCount(0);
  await page.selectOption('#clockStyleSelect', 'minimal');
  await page.clock.setSystemTime(NOW);
  await page.clock.runFor(100);
  await expect(page.locator(time)).toHaveText('09:41:30');
  await expect(page.locator('.flip-card')).toHaveCount(0);
});

test('day, week and year progress', async ({ page, openApp }) => {
  await openApp();
  await page.click('#settingsBtn');
  for (const name of ['day', 'week', 'year']) {
    await page.click(`#${name}ProgressToggle`);
    await expect(page.locator(`#${name}ProgressToggle`)).toHaveClass(/\bon\b/);
    await expect(page.locator(`#${name}ProgressWrap`)).toHaveClass(/\bactive\b/);
  }
  await page.clock.runFor(100);
  await expect(page.locator('#dayProgressVal')).toHaveText('40.4%');
  await expect(page.locator('#weekProgressVal')).toHaveText('34.3%');
  await expect(page.locator('#yearProgressVal')).toHaveText('19.0%');
  await expect(page.locator('#dayProgressBar')).toHaveAttribute('style', /width: 40\.38/);
});
