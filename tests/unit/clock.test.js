import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calculateTimeProgress } from '../../src/features/clock/progress-math.js';
import { timeToWords } from '../../src/features/clock/word-clock.js';

test('timeToWords covers every minute of the day', () => {
  for (let hour = 0; hour < 24; hour++) {
    for (let minute = 0; minute < 60; minute++) {
      assert.match(timeToWords(hour, minute), /^It's [a-z][a-z' -]+$/);
      assert.doesNotMatch(timeToWords(hour, minute), /undefined/);
    }
  }
});

test('timeToWords rolls over to the next hour in the second half', () => {
  assert.equal(timeToWords(0, 0), "It's twelve o'clock");
  assert.equal(timeToWords(11, 31), "It's twenty-nine minutes to twelve");
  assert.equal(timeToWords(12, 59), "It's one minute to one");
});

test('time progress at the edges of a day, week and year', () => {
  // 1 January 2029 is a Monday.
  assert.deepEqual(calculateTimeProgress(new Date(2029, 0, 1, 0, 0, 0)), {
    dayPct: 0,
    weekPct: 0,
    yearPct: 0,
  });
  // The last second of a Sunday that is also the last day of the year.
  const end = calculateTimeProgress(new Date(2028, 11, 31, 23, 59, 59));
  assert.ok(end.dayPct > 99.99 && end.dayPct < 100);
  assert.ok(end.weekPct > 99.99 && end.weekPct < 100);
  assert.ok(end.yearPct > 99.99 && end.yearPct < 100);
});
