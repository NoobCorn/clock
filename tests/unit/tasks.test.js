import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  buildDue,
  compareByDue,
  computeDueTiers,
  isOverdue,
  timeInputValue,
} from '../../src/features/tasks/task-rules.js';

test('buildDue uses the end of the day when no time is given', () => {
  assert.equal(buildDue(null, null), null);
  assert.equal(buildDue('2026-03-11', null), new Date(2026, 2, 11, 23, 59).toISOString());
  assert.equal(buildDue('2026-03-11', ''), new Date(2026, 2, 11, 23, 59).toISOString());
  assert.equal(buildDue('2026-03-11', '08:05'), new Date(2026, 2, 11, 8, 5).toISOString());
});

test('only unfinished tasks with a past due date are overdue', () => {
  const past = new Date(Date.now() - 1000).toISOString();
  const future = new Date(Date.now() + 60_000).toISOString();
  assert.ok(isOverdue({ due: past, completed: false }));
  assert.ok(!isOverdue({ due: past, completed: true }));
  assert.ok(!isOverdue({ due: future, completed: false }));
  assert.ok(!isOverdue({ due: null, completed: false }));
});

test('dated tasks come first, soonest first; others keep their order', () => {
  const tasks = [
    { id: 1, due: null },
    { id: 2, due: '2026-03-13T00:00:00.000Z' },
    { id: 3, due: null },
    { id: 4, due: '2026-03-12T00:00:00.000Z' },
  ];
  assert.deepEqual(
    tasks.sort(compareByDue).map((task) => task.id),
    [4, 2, 1, 3],
  );
});

test('due colours depend on order, not on how far away the date is', () => {
  const tasks = [11, 12, 13].map((day, i) => ({ id: i + 1, due: `2026-03-${day}T00:00:00.000Z` }));
  assert.deepEqual(computeDueTiers(tasks), { 1: 'red', 2: 'orange', 3: 'green' });
  assert.deepEqual(computeDueTiers([tasks[2]]), { 3: 'red' });
});

test('timeInputValue pads hours and minutes', () => {
  assert.equal(timeInputValue(new Date(2026, 2, 11, 9, 4)), '09:04');
});
