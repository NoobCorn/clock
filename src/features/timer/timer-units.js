// Pure calculations: no page access, so they are easy to test.

export function clampUnit(value, min, max) {
  value = parseInt(value, 10);
  if (isNaN(value)) value = 0;
  return Math.min(max, Math.max(min, value));
}

export function secondsToUnits(totalSeconds) {
  return {
    hours: Math.floor(totalSeconds / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

/** Browser tab title while the timer runs, for example "Timer 00:04:59". */
export function formatTimerTitle(totalSeconds) {
  const { hours, minutes, seconds } = secondsToUnits(totalSeconds);
  return `Timer ${[hours, minutes, seconds].map((n) => String(n).padStart(2, '0')).join(':')}`;
}
