// The only file that touches localStorage. The keys and formats are described in
// docs/architecture.md. Visitors already have data saved under them, so do not rename them.
import { state } from './state.js';

const SETTINGS_KEY = 'clockSettings';
const TASKS_KEY = 'clockTasks';
const TASKS_CLEAR_DAY_KEY = 'clockTasksLastClearDay';

export function loadSettings() {
  try {
    const saved = localStorage.getItem(SETTINGS_KEY);
    if (saved) {
      const settings = JSON.parse(saved);
      // The "vintage" style was removed; old visitors may still have it saved.
      if (settings.clockStyle === 'vintage') settings.clockStyle = 'minimal';
      Object.assign(state, settings);
    }
  } catch {
    // Damaged or blocked storage: keep the defaults.
  }
}

export function saveSettings() {
  try {
    const toSave = {
      theme: state.theme,
      font: state.font,
      clockStyle: state.clockStyle,
      showSeconds: state.showSeconds,
      showDate: state.showDate,
      timeFormat: state.timeFormat,
      timezone: state.timezone,
      gradientOn: state.gradientOn,
      gradientMovement: state.gradientMovement,
      gradientStyle: state.gradientStyle,
      showDayProgress: state.showDayProgress,
      showWeekProgress: state.showWeekProgress,
      showYearProgress: state.showYearProgress,
      alarmSound: state.alarmSound,
      lastSetHours: state.lastSetHours,
      lastSetMinutes: state.lastSetMinutes,
      lastSetSeconds: state.lastSetSeconds,
      mode: state.mode,
    };
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(toSave));
  } catch {
    // Storage is full or blocked: the page still works, it just will not remember.
  }
}

/** Returns the saved tasks and the day finished tasks were last cleared; missing parts are left out. */
export function readSavedTasks() {
  const data = {};
  try {
    const saved = localStorage.getItem(TASKS_KEY);
    if (saved) {
      const tasks = JSON.parse(saved);
      if (Array.isArray(tasks)) data.tasks = tasks;
    }
    const lastClearDay = localStorage.getItem(TASKS_CLEAR_DAY_KEY);
    if (lastClearDay) data.lastClearDay = lastClearDay;
  } catch {
    // Damaged or blocked storage: start with an empty list.
  }
  return data;
}

export function writeSavedTasks(tasks, lastClearDay) {
  try {
    localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
    localStorage.setItem(TASKS_CLEAR_DAY_KEY, lastClearDay);
  } catch {
    // Storage is full or blocked: the page still works, it just will not remember.
  }
}
