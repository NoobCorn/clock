import { state } from '../../state.js';
import { calculateTimeProgress } from './progress-math.js';

export function updateProgressVisibility() {
  document.getElementById('dayProgressWrap').classList.toggle('active', state.showDayProgress);
  document.getElementById('weekProgressWrap').classList.toggle('active', state.showWeekProgress);
  document.getElementById('yearProgressWrap').classList.toggle('active', state.showYearProgress);

  const dayBtn = document.getElementById('dayProgressToggle');
  const weekBtn = document.getElementById('weekProgressToggle');
  const yearBtn = document.getElementById('yearProgressToggle');

  if (dayBtn) dayBtn.classList.toggle('on', state.showDayProgress);
  if (weekBtn) weekBtn.classList.toggle('on', state.showWeekProgress);
  if (yearBtn) yearBtn.classList.toggle('on', state.showYearProgress);
}

export function updateTimeProgress(now) {
  const { dayPct, weekPct, yearPct } = calculateTimeProgress(now);

  if (state.showDayProgress) {
    document.getElementById('dayProgressVal').textContent = `${dayPct.toFixed(1)}%`;
    document.getElementById('dayProgressBar').style.width = `${dayPct}%`;
  }
  if (state.showWeekProgress) {
    document.getElementById('weekProgressVal').textContent = `${weekPct.toFixed(1)}%`;
    document.getElementById('weekProgressBar').style.width = `${weekPct}%`;
  }
  if (state.showYearProgress) {
    document.getElementById('yearProgressVal').textContent = `${yearPct.toFixed(1)}%`;
    document.getElementById('yearProgressBar').style.width = `${yearPct}%`;
  }
}
