import { state } from '../../state.js';
import { saveSettings } from '../../storage.js';
import { ensureAudioCtx } from '../../utils/audio.js';
import { startAlarm, stopAlarm } from './alarm.js';
import { scheduleSizeTimerRing, sizeTimerRing, updateRing } from './timer-ring.js';
import { clampUnit, formatTimerTitle, secondsToUnits } from './timer-units.js';

const hoursInput = document.getElementById('hoursInput');
const minutesInput = document.getElementById('minutesInput');
const secondsInput = document.getElementById('secondsInput');
const timerPlayBtn = document.getElementById('timerPlayBtn');
const playIcon = document.getElementById('playIcon');
const timerResetBtn = document.getElementById('timerResetBtnNew');

export function setupTimer() {
  timerPlayBtn.addEventListener('click', toggleTimer);
  timerResetBtn.addEventListener('click', resetTimer);

  document.querySelectorAll('.unit-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      adjustTimerUnit(btn.dataset.unit, parseInt(btn.dataset.dir, 10));
    });
  });

  [hoursInput, minutesInput, secondsInput].forEach((input) => {
    input.addEventListener('focus', () => input.select());
    input.addEventListener('input', () => {
      input.value = input.value.replace(/\D/g, '').slice(0, 2);
    });
    input.addEventListener('change', () => {
      refreshTimerFromInputs();
    });
    input.addEventListener('blur', () => {
      refreshTimerFromInputs();
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') input.blur();
    });
  });
}

/** Shows the duration saved by an earlier visit. */
export function showSavedTimer() {
  setUnitValues(state.lastSetHours, state.lastSetMinutes, state.lastSetSeconds);
  refreshTimerFromInputs();
}

/** Keeps the ring sized to the window and the tab title up to date. */
export function startTimerUpdates() {
  requestAnimationFrame(sizeTimerRing);
  window.addEventListener('resize', scheduleSizeTimerRing);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(sizeTimerRing).catch(() => {});
  }

  setInterval(updateTimerTabTitleFromClock, 250);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') updateTimerTabTitleFromClock();
  });
}

function getUnitValues() {
  return {
    hours: clampUnit(hoursInput.value, 0, 99),
    minutes: clampUnit(minutesInput.value, 0, 59),
    seconds: clampUnit(secondsInput.value, 0, 59),
  };
}

function setUnitValues(h, m, s) {
  hoursInput.value = String(h).padStart(2, '0');
  minutesInput.value = String(m).padStart(2, '0');
  secondsInput.value = String(s).padStart(2, '0');
}

function refreshTimerFromInputs() {
  const u = getUnitValues();
  setUnitValues(u.hours, u.minutes, u.seconds);
  state.timerTotal = u.hours * 3600 + u.minutes * 60 + u.seconds;
  state.timerTime = state.timerTotal;
  if (!state.timerRunning) {
    state.lastSetHours = u.hours;
    state.lastSetMinutes = u.minutes;
    state.lastSetSeconds = u.seconds;
    saveSettings();
  }
  updateRing();
}

function adjustTimerUnit(unit, dir) {
  if (state.timerRunning) return;
  const u = getUnitValues();
  if (unit === 'hours') u.hours = clampUnit(u.hours + dir, 0, 99);
  if (unit === 'minutes') u.minutes = clampUnit(u.minutes + dir, 0, 59);
  if (unit === 'seconds') u.seconds = clampUnit(u.seconds + dir, 0, 59);
  setUnitValues(u.hours, u.minutes, u.seconds);
  refreshTimerFromInputs();
}

function setTimerControlsDisabled(disabled) {
  [hoursInput, minutesInput, secondsInput].forEach((el) => {
    el.disabled = disabled;
  });
  document.querySelectorAll('.unit-btn').forEach((btn) => {
    btn.disabled = disabled;
  });
}

function setPlayIcon(playing) {
  playIcon.innerHTML = playing
    ? '<rect x="6" y="5" width="4" height="14" rx="1"></rect><rect x="14" y="5" width="4" height="14" rx="1"></rect>'
    : '<path d="M8 5v14l11-7z"></path>';
  timerPlayBtn.setAttribute('aria-label', playing ? 'Pause timer' : 'Start timer');
}

function toggleTimer() {
  ensureAudioCtx();

  if (state.timerAlarming) {
    stopAlarm();
    startTimer();
    return;
  }

  if (state.timerRunning) {
    pauseTimer();
  } else {
    startTimer();
  }
}

function startTimer() {
  if (state.timerTime <= 0) {
    refreshTimerFromInputs();
  }
  if (state.timerTime <= 0) return;
  state.timerRunning = true;
  state.timerEndAt = Date.now() + state.timerTime * 1000;
  setPlayIcon(true);
  setTimerControlsDisabled(true);
  requestAnimationFrame(animateRing);
}

function pauseTimer() {
  state.timerRunning = false;
  setPlayIcon(false);
  setTimerControlsDisabled(false);
  if (state.mode === 'timer') document.title = 'Timer';
  updateRing();
}

function resetTimer() {
  stopAlarm();
  state.timerRunning = false;
  setPlayIcon(false);
  setTimerControlsDisabled(false);
  setUnitValues(state.lastSetHours, state.lastSetMinutes, state.lastSetSeconds);
  refreshTimerFromInputs();
  if (state.mode === 'timer') document.title = 'Timer';
}

function animateRing() {
  if (state.mode !== 'timer' || !state.timerRunning) return;

  const remainingMs = Math.max(0, state.timerEndAt - Date.now());
  const remainingSeconds = Math.ceil(remainingMs / 1000);

  if (remainingSeconds !== state.timerTime) {
    state.timerTime = remainingSeconds;
    const { hours, minutes, seconds } = secondsToUnits(state.timerTime);
    setUnitValues(hours, minutes, seconds);
    document.title = formatTimerTitle(state.timerTime);
  }

  updateRing(remainingMs / 1000);

  if (remainingMs <= 0) {
    state.timerTime = 0;
    pauseTimer();
    document.title = '✓ Timer Complete';
    startAlarm();
    return;
  }

  requestAnimationFrame(animateRing);
}

// Browsers pause requestAnimationFrame in background tabs but only slow setInterval down to
// about once per second. This keeps the tab title correct there, straight from timerEndAt.
function updateTimerTabTitleFromClock() {
  if (state.mode !== 'timer') return;
  if (state.timerAlarming) {
    document.title = '✓ Timer Complete';
    return;
  }
  if (!state.timerRunning) return;

  const remainingMs = Math.max(0, state.timerEndAt - Date.now());
  const remainingSeconds = Math.ceil(remainingMs / 1000);
  document.title = formatTimerTitle(remainingSeconds);
}
