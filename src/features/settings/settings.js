// Connects the settings panel to the state. Theme, gradient and font are in appearance.js.
import { state } from '../../state.js';
import { saveSettings } from '../../storage.js';
import { updateClockStyle } from '../clock/clock.js';
import { updateProgressVisibility } from '../clock/time-progress.js';
import { applyAlarmSound } from '../timer/alarm.js';
import { applyAppearance, setupAppearance } from './appearance.js';

const secondsToggle = document.getElementById('secondsToggle');
const dateToggle = document.getElementById('dateToggle');
const clockStyleSelect = document.getElementById('clockStyleSelect');
const timeFormatSelect = document.getElementById('timeFormatSelect');
const timezoneSelect = document.getElementById('timezoneSelect');

export function setupSettings() {
  setupAppearance();

  secondsToggle.addEventListener('click', () => {
    state.showSeconds = !state.showSeconds;
    updateSecondsToggle();
    saveSettings();
  });

  dateToggle.addEventListener('click', () => {
    state.showDate = !state.showDate;
    updateDateToggle();
    saveSettings();
  });

  clockStyleSelect.addEventListener('change', (e) => {
    state.clockStyle = e.target.value;
    updateClockStyle();
    saveSettings();
  });

  document.getElementById('dayProgressToggle').addEventListener('click', () => {
    state.showDayProgress = !state.showDayProgress;
    updateProgressVisibility();
    saveSettings();
  });

  document.getElementById('weekProgressToggle').addEventListener('click', () => {
    state.showWeekProgress = !state.showWeekProgress;
    updateProgressVisibility();
    saveSettings();
  });

  document.getElementById('yearProgressToggle').addEventListener('click', () => {
    state.showYearProgress = !state.showYearProgress;
    updateProgressVisibility();
    saveSettings();
  });

  timeFormatSelect.addEventListener('change', (e) => {
    state.timeFormat = e.target.value;
    saveSettings();
  });

  timezoneSelect.addEventListener('change', (e) => {
    state.timezone = e.target.value;
    saveSettings();
  });
}

/** Updates the whole page to match the state. Used once, after loading the saved settings. */
export function applySettings() {
  applyAppearance();
  updateSecondsToggle();
  updateDateToggle();
  updateProgressVisibility();
  updateClockStyle();

  clockStyleSelect.value = state.clockStyle;
  timeFormatSelect.value = state.timeFormat;
  timezoneSelect.value = state.timezone;
  applyAlarmSound();
}

function updateSecondsToggle() {
  if (state.showSeconds) {
    secondsToggle.classList.add('on');
  } else {
    secondsToggle.classList.remove('on');
  }
}

function updateDateToggle() {
  if (state.showDate) {
    dateToggle.classList.add('on');
  } else {
    dateToggle.classList.remove('on');
  }
}
