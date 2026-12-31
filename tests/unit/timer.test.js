import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  clampUnit,
  formatTimerTitle,
  secondsToUnits,
} from '../../src/features/timer/timer-units.js';

test('clampUnit accepts typed text and keeps it in range', () => {
  assert.equal(clampUnit('07', 0, 59), 7);
  assert.equal(clampUnit('75', 0, 59), 59);
  assert.equal(clampUnit(-1, 0, 59), 0);
  assert.equal(clampUnit('', 0, 59), 0);
});

test('seconds are split into hours, minutes and seconds', () => {
  assert.deepEqual(secondsToUnits(3661), { hours: 1, minutes: 1, seconds: 1 });
  assert.deepEqual(secondsToUnits(359_999), { hours: 99, minutes: 59, seconds: 59 });
  assert.equal(formatTimerTitle(299), 'Timer 00:04:59');
});
