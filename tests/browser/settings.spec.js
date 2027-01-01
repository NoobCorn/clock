import { test, expect, readSettings, readTasks } from './app.js';

const cssVariable = (page, name) =>
  page.evaluate((n) => document.documentElement.style.getPropertyValue(n), name);

test('all themes and fonts are offered', async ({ page, openApp }) => {
  await openApp();
  await expect(page.locator('.theme-preview')).toHaveCount(10);
  await expect(page.locator('.font-preview')).toHaveCount(10);
  await expect(page.locator('.theme-preview.active')).toHaveAttribute('title', 'Midnight');
  await expect(page.locator('.font-preview.active')).toHaveText('Inter');
});

test('choosing a theme and font applies and saves them', async ({ page, openApp }) => {
  await openApp();
  await page.click('#settingsBtn');
  await page.click('[data-theme="Snow"]');
  await page.click('[data-font="Space Mono"]');
  expect(await cssVariable(page, '--bg-primary')).toBe('#f5f5f5');
  expect(await cssVariable(page, '--text-primary')).toBe('#000000');
  expect(await cssVariable(page, '--gradient-2')).toBe('#ffffff');
  await expect(page.locator('body')).toHaveClass('font-space-mono');
  await expect(page.locator('.theme-preview.active')).toHaveAttribute('title', 'Snow');

  await page.reload();
  expect(await cssVariable(page, '--bg-primary')).toBe('#f5f5f5');
  await expect(page.locator('body')).toHaveClass('font-space-mono');
});

test('gradient options', async ({ page, openApp }) => {
  await openApp();
  await page.click('#settingsBtn');
  const body = page.locator('body');
  const from = 'rgb(15, 15, 30) 0%, rgb(26, 26, 62) 100%';
  await expect(page.locator('#gradientOptions')).toBeHidden();
  await expect(body).toHaveCSS('background-image', 'none');

  await page.click('#gradientToggle');
  await expect(body).toHaveCSS('background-image', `linear-gradient(135deg, ${from})`);
  await expect(body).toHaveCSS('animation-name', 'none');
  await page.click('#gradientMovementToggle');
  await expect(body).toHaveCSS('animation-name', 'gradientShift');

  await page.click('[data-gradient="diagonal"]');
  await expect(body).toHaveCSS('background-image', `linear-gradient(45deg, ${from})`);
  await page.click('[data-gradient="radial"]');
  await expect(body).toHaveCSS('background-image', `radial-gradient(circle, ${from})`);
  await expect(page.locator('.gradient-option.active')).toHaveText('Radial');
  expect(await readSettings(page)).toMatchObject({
    gradientOn: true,
    gradientMovement: true,
    gradientStyle: 'radial',
  });

  await page.click('#gradientToggle');
  await expect(body).toHaveCSS('background-image', 'none');
  await expect(page.locator('#gradientOptions')).toBeHidden();
});

test('saved settings keep their exact format', async ({ page, openApp }) => {
  await openApp();
  expect(await readSettings(page)).toEqual({
    theme: 'Midnight',
    font: 'Inter',
    clockStyle: 'minimal',
    showSeconds: true,
    showDate: true,
    timeFormat: '12',
    timezone: 'local',
    gradientOn: false,
    gradientMovement: false,
    gradientStyle: 'linear',
    showDayProgress: false,
    showWeekProgress: false,
    showYearProgress: false,
    alarmSound: 'Classic Beep',
    lastSetHours: 0,
    lastSetMinutes: 5,
    lastSetSeconds: 0,
    mode: 'clock',
  });
  const keys = await page.evaluate(() => Object.keys(localStorage).sort());
  expect(keys.filter((key) => key !== 'clockTasks' && key !== 'clockTasksLastClearDay')).toEqual([
    'clockSettings',
  ]);
});

test('settings from an earlier visit are restored', async ({ page, openApp }) => {
  const clockSettings = {
    theme: 'Gold',
    font: 'Lora',
    clockStyle: 'large',
    showSeconds: false,
    showDate: false,
    timeFormat: '24',
    timezone: 'Asia/Tokyo',
    gradientOn: true,
    gradientMovement: true,
    gradientStyle: 'diagonal',
    showDayProgress: true,
    showWeekProgress: false,
    showYearProgress: true,
    alarmSound: 'Rooster',
    lastSetHours: 1,
    lastSetMinutes: 2,
    lastSetSeconds: 3,
    mode: 'clock',
  };
  await openApp({ storage: { clockSettings } });
  await expect(page.locator('#time')).toHaveText('22:41');
  await expect(page.locator('body')).toHaveClass('font-lora gradient-on gradient-diagonal');
  await expect(page.locator('#timeFormatSelect')).toHaveValue('24');
  await expect(page.locator('#timezoneSelect')).toHaveValue('Asia/Tokyo');
  await expect(page.locator('#alarmSoundSelect')).toHaveValue('Rooster');
  await expect(page.locator('#hoursInput')).toHaveValue('01');
  await expect(page.locator('.progress-item.active')).toHaveCount(2);
  expect(await readSettings(page)).toEqual(clockSettings);
});

test('old or damaged saved data does not break the page', async ({ page, openApp }) => {
  await openApp({
    storage: {
      clockSettings: { clockStyle: 'vintage', alarmSound: 'Removed sound' },
      clockTasks: '{not json',
    },
  });
  await expect(page.locator('#clockDisplay')).toHaveClass('clock-display style-minimal');
  await expect(page.locator('#alarmSoundSelect')).toHaveValue('Classic Beep');
  await expect(page.locator('#todoBody')).toHaveText('No tasks yet — add one below');
});

// A name that no longer exists must not stop the page from starting. Everything else that was
// saved has to stay exactly as it was.
for (const { title, saved, expected } of [
  {
    title: 'an unknown theme becomes Midnight',
    saved: { theme: 'No such theme', font: 'Lora' },
    expected: { theme: 'Midnight', font: 'Lora' },
  },
  {
    title: 'an unknown font becomes Inter',
    saved: { theme: 'Gold', font: 'No such font' },
    expected: { theme: 'Gold', font: 'Inter' },
  },
  {
    title: 'an unknown theme and font both get their default',
    saved: { theme: 'No such theme', font: 'No such font' },
    expected: { theme: 'Midnight', font: 'Inter' },
  },
  {
    title: 'the theme "midnight" from an early version becomes Midnight',
    saved: { theme: 'midnight', font: 'Inter' },
    expected: { theme: 'Midnight', font: 'Inter' },
  },
  {
    title: 'the theme "Custom" from an early version becomes Midnight',
    saved: { theme: 'Custom', font: 'Inter' },
    expected: { theme: 'Midnight', font: 'Inter' },
  },
  {
    title: 'an existing theme and font are kept',
    saved: { theme: 'Gold', font: 'Lora' },
    expected: { theme: 'Gold', font: 'Lora' },
  },
]) {
  test(`saved names: ${title}`, async ({ page, openApp }) => {
    const otherSettings = {
      clockStyle: 'large',
      showSeconds: true,
      showDate: false,
      timeFormat: '24',
      timezone: 'Asia/Tokyo',
      gradientOn: true,
      gradientMovement: true,
      gradientStyle: 'diagonal',
      showDayProgress: true,
      showWeekProgress: false,
      showYearProgress: true,
      alarmSound: 'Rooster',
      lastSetHours: 1,
      lastSetMinutes: 2,
      lastSetSeconds: 3,
      mode: 'clock',
    };
    const clockTasks = [
      { id: 1, name: 'Essay', due: '2026-03-14T03:59:00.000Z', completed: false },
      { id: 2, name: 'Call home', due: null, completed: true },
    ];
    await openApp({
      storage: {
        clockSettings: { ...saved, ...otherSettings },
        clockTasks,
        clockTasksLastClearDay: 'Wed Mar 11 2026',
      },
    });

    await expect(page.locator('#time')).toHaveText('22:41:30');
    await page.clock.runFor(2000);
    await expect(page.locator('#time')).toHaveText('22:41:32');

    await expect(page.locator('.theme-preview.active')).toHaveAttribute('title', expected.theme);
    await expect(page.locator('.font-preview.active')).toHaveText(expected.font);
    await expect(page.locator('.task-name')).toHaveText(['Essay', 'Call home']);
    expect(await readSettings(page)).toEqual({ ...otherSettings, ...expected });
    expect(await readTasks(page)).toEqual(clockTasks);
  });
}
