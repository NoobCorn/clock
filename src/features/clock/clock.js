import { state } from '../../state.js';
import { renderFlipClock, resetFlipClock } from './flip-clock.js';
import { updateTimeProgress } from './time-progress.js';
import { timeToWords } from './word-clock.js';

const timeDisplay = document.getElementById('time');
const dateDisplay = document.getElementById('date');
const clockDisplayEl = document.getElementById('clockDisplay');

/** Runs ten times per second. Does nothing while the timer is showing. */
export function updateClock() {
  if (state.mode === 'clock') {
    displayClock();
  }
}

export function updateClockStyle() {
  clockDisplayEl.className = `clock-display style-${state.clockStyle}`;
}

function displayClock() {
  let now;
  if (state.timezone === 'local') {
    now = new Date();
  } else {
    now = new Date(new Date().toLocaleString('en-US', { timeZone: state.timezone }));
  }

  const hours = now.getHours();
  const minutes = now.getMinutes();
  const seconds = now.getSeconds();

  const hrStr = String(state.timeFormat === '12' ? hours % 12 || 12 : hours).padStart(2, '0');
  const minStr = String(minutes).padStart(2, '0');
  const secStr = String(seconds).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';

  let timeStr = `${hrStr}:${minStr}`;
  if (state.showSeconds) timeStr += `:${secStr}`;
  if (state.timeFormat === '12') timeStr += ` ${ampm}`;

  if (state.clockStyle === 'flip') {
    renderFlipClock({
      timeDisplay,
      hrStr,
      minStr,
      secStr,
      ampm,
      showSeconds: state.showSeconds,
      showAmPm: state.timeFormat === '12',
    });
  } else if (state.clockStyle === 'word') {
    timeDisplay.textContent = timeToWords(hours, minutes);
    resetFlipClock();
  } else {
    timeDisplay.textContent = timeStr;
    resetFlipClock();
  }

  document.title = timeStr;

  if (state.showDate) {
    const dateStr = now.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    });
    dateDisplay.textContent = dateStr;
  } else {
    dateDisplay.textContent = '';
  }

  updateTimeProgress(now);
}
