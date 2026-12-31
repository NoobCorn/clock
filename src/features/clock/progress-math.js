/** How much of the day, the week (starting Monday) and the year has passed, in percent. */
export function calculateTimeProgress(now) {
  const secondsInDay = 86400;
  const elapsedSeconds = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
  const dayPct = Math.min(100, Math.max(0, (elapsedSeconds / secondsInDay) * 100));

  const dayOfWeek = (now.getDay() + 6) % 7;
  const secondsInWeek = 7 * 86400;
  const elapsedWeekSeconds = dayOfWeek * 86400 + elapsedSeconds;
  const weekPct = Math.min(100, Math.max(0, (elapsedWeekSeconds / secondsInWeek) * 100));

  const startOfYear = new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0);
  const endOfYear = new Date(now.getFullYear() + 1, 0, 1, 0, 0, 0, 0);
  const yearPct = Math.min(
    100,
    Math.max(0, ((now - startOfYear) / (endOfYear - startOfYear)) * 100),
  );

  return { dayPct, weekPct, yearPct };
}
