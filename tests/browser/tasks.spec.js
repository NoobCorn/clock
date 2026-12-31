import { test, expect, readStorage, readTasks } from './app.js';

const names = (page) => page.locator('.task-name');
const TODAY = 'Wed Mar 11 2026';

function saved(tasks, day = TODAY) {
  return { storage: { clockTasks: tasks, clockTasksLastClearDay: day } };
}

const task = (id, name, due = null, completed = false) => ({ id, name, due, completed });

async function addUndated(page, name) {
  await page.fill('#newTaskInput', name);
  await page.press('#newTaskInput', 'Enter');
  await page.click('#skipDateBtn');
}

test('empty list', async ({ page, openApp }) => {
  await openApp();
  await expect(page.locator('#todoPanel')).not.toHaveClass(/\bopen\b/);
  await page.click('#tasksBtn');
  await expect(page.locator('#todoPanel')).toHaveClass(/\bopen\b/);
  await expect(page.locator('#todoBody')).toHaveText('No tasks yet — add one below');
  await expect(page.locator('#todoProgressText')).toHaveText('0 of 0 tasks completed');
  await page.click('#closeTodo');
  await expect(page.locator('#todoPanel')).not.toHaveClass(/\bopen\b/);
});

test('add tasks without a date, with a date, and with a date and time', async ({
  page,
  openApp,
}) => {
  await openApp();
  await page.click('#tasksBtn');
  await addUndated(page, '  Read chapter 3  ');

  await page.fill('#newTaskInput', 'Essay');
  await page.click('#addTaskBtn');
  await expect(page.locator('#addTaskRow')).toBeHidden();
  await page.fill('#newTaskDateInput', '2026-03-13');
  await page.click('#nextDateBtn');
  await page.click('#skipTimeBtn');

  await page.fill('#newTaskInput', 'Call');
  await page.click('#addTaskBtn');
  await page.fill('#newTaskDateInput', '2026-03-11');
  await page.press('#newTaskDateInput', 'Enter');
  await page.fill('#newTaskTimeInput', '15:30');
  await page.click('#setTaskTimeBtn');

  await expect(names(page)).toHaveText(['Call', 'Essay', 'Read chapter 3']);
  await expect(page.locator('.task-due')).toHaveText(['Due 3:30 PM', 'Due Fri, Mar 13, 11:59 PM']);
  await expect(page.locator('.task-due').nth(0)).toHaveClass(/tier-red/);
  await expect(page.locator('.task-due').nth(1)).toHaveClass(/tier-green/);
  expect(await readTasks(page)).toEqual([
    task(1, 'Read chapter 3'),
    task(2, 'Essay', '2026-03-14T03:59:00.000Z'),
    task(3, 'Call', '2026-03-11T19:30:00.000Z'),
  ]);
  await expect(page.locator('#newTaskInput')).toBeFocused();
});

test('past dates and times are refused', async ({ page, openApp }) => {
  await openApp();
  await page.click('#tasksBtn');
  await page.fill('#newTaskInput', 'Late');
  await page.click('#addTaskBtn');
  await page.fill('#newTaskDateInput', '2026-03-10');
  await page.click('#nextDateBtn');
  await expect(page.locator('#dateFieldError')).toBeVisible();
  await page.fill('#newTaskDateInput', '2026-03-11');
  await expect(page.locator('#dateFieldError')).toBeHidden();
  await page.click('#nextDateBtn');
  await expect(page.locator('#newTaskTimeInput')).toHaveAttribute('min', '09:41');
  await page.fill('#newTaskTimeInput', '08:00');
  await page.click('#setTaskTimeBtn');
  await expect(page.locator('#timeFieldError')).toBeVisible();
  await expect(names(page)).toHaveCount(0);
});

test('blank names are ignored', async ({ page, openApp }) => {
  await openApp();
  await page.click('#tasksBtn');
  await page.fill('#newTaskInput', '   ');
  await page.click('#addTaskBtn');
  await expect(page.locator('#addTaskRow')).toBeVisible();
});

test('complete and reopen a task', async ({ page, openApp }) => {
  await openApp(saved([task(1, 'One'), task(2, 'Two'), task(3, 'Three')]));
  await page.click('#tasksBtn');
  await page.locator('.task-checkbox').first().click();
  await expect(page.locator('.todo-section-label')).toHaveText(['Tasks', 'Completed']);
  await expect(names(page)).toHaveText(['Two', 'Three', 'One']);
  await expect(page.locator('#todoProgressText')).toHaveText('1 of 3 tasks completed');
  await expect(page.locator('#todoProgressPct')).toHaveText('33%');
  expect((await readTasks(page))[0].completed).toBe(true);
  await page.locator('.task-card.completed .task-checkbox').click();
  await expect(names(page)).toHaveText(['One', 'Two', 'Three']);
});

test('delete asks first', async ({ page, openApp }) => {
  await openApp(saved([task(1, 'One'), task(2, 'Two')]));
  await page.click('#tasksBtn');
  await page.locator('.task-delete-btn').first().click();
  await expect(page.locator('.task-delete-confirm-text')).toHaveText(
    'Delete "One"? This can\'t be undone.',
  );
  await page.click('[data-cancel-delete]');
  await expect(names(page)).toHaveText(['One', 'Two']);
  await page.locator('.task-delete-btn').first().click();
  await page.click('[data-confirm-delete]');
  await expect(names(page)).toHaveText(['Two']);
  expect(await readTasks(page)).toEqual([task(2, 'Two')]);
});

test('clear all asks first', async ({ page, openApp }) => {
  await openApp(saved([task(1, 'One'), task(2, 'Two')]));
  await page.click('#tasksBtn');
  await page.click('#clearTasksBtn');
  await page.click('#cancelClearBtn');
  await expect(names(page)).toHaveCount(2);
  await page.click('#clearTasksBtn');
  await page.click('#confirmClearBtn');
  await expect(names(page)).toHaveCount(0);
  await expect(page.locator('#clearTasksBtn')).toBeVisible();
  expect(await readTasks(page)).toEqual([]);
});

test('overdue tasks are separated and appear when their time passes', async ({ page, openApp }) => {
  await openApp(
    saved([
      task(1, 'Later', '2026-03-12T16:00:00.000Z'),
      task(2, 'Soon', '2026-03-11T13:42:00.000Z'),
      task(3, 'Missed', '2026-03-10T16:00:00.000Z'),
    ]),
  );
  await page.click('#tasksBtn');
  await expect(names(page)).toHaveText(['Missed', 'Soon', 'Later']);
  await expect(page.locator('.flag-high')).toHaveCount(1);
  await page.clock.runFor(60_000); // the list refreshes every 30 seconds
  await expect(page.locator('.flag-high')).toHaveCount(2);
  await expect(page.locator('.task-due').nth(1)).toHaveText('Overdue · 9:42 AM');
});

test('completed tasks disappear on a new day, on load and at midnight', async ({
  page,
  openApp,
}) => {
  await openApp({
    now: new Date('2026-03-11T23:59:45-04:00'),
    ...saved([task(1, 'Done yesterday', null, true), task(2, 'Open')], 'Tue Mar 10 2026'),
  });
  await page.click('#tasksBtn');
  await expect(names(page)).toHaveText(['Open']);
  expect(await readStorage(page, 'clockTasksLastClearDay')).toBe(TODAY);
  await page.locator('.task-checkbox').click();
  await expect(names(page)).toHaveText(['Open']);
  await page.clock.runFor(60_000);
  await expect(names(page)).toHaveCount(0);
  expect(await readStorage(page, 'clockTasksLastClearDay')).toBe('Thu Mar 12 2026');
});

test('undated tasks can be reordered by dragging the handle', async ({ page, openApp }) => {
  await openApp(saved([task(1, 'One'), task(2, 'Two'), task(3, 'Three')]));
  await page.click('#tasksBtn');
  await page.clock.runFor(1000);
  // The page's own timers are paused, so drive the drag events directly.
  await page.evaluate(() => {
    const card = (id) => document.querySelector(`.task-card[data-id="${id}"]`);
    const dataTransfer = new DataTransfer();
    const fire = (element, type, clientY = 0) =>
      element.dispatchEvent(
        new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer, clientY }),
      );
    card(3).querySelector('.task-drag-handle').dispatchEvent(new MouseEvent('mousedown'));
    if (!card(3).draggable) throw new Error('The handle did not make the card draggable');
    fire(card(3), 'dragstart');
    fire(card(1), 'dragover', card(1).getBoundingClientRect().top + 1);
    if (!card(1).classList.contains('drag-over-top')) throw new Error('No drop marker');
    fire(card(1), 'drop');
  });
  await expect(names(page)).toHaveText(['Three', 'One', 'Two']);
  expect((await readTasks(page)).map((t) => t.id)).toEqual([3, 1, 2]);
});

test('task names cannot inject HTML', async ({ page, openApp }) => {
  await openApp();
  await page.click('#tasksBtn');
  await addUndated(page, '<b class="injected">x</b> & "quotes"');
  await expect(names(page)).toHaveText('<b class="injected">x</b> & "quotes"');
  await expect(page.locator('.injected')).toHaveCount(0);
});

test('tasks survive a reload and new ids continue from the highest', async ({ page, openApp }) => {
  await openApp(saved([task(7, 'Seven')]));
  await page.click('#tasksBtn');
  await addUndated(page, 'Eight');
  await page.reload();
  await expect(names(page)).toHaveText(['Seven', 'Eight']);
  expect((await readTasks(page)).map((t) => t.id)).toEqual([7, 8]);
});
