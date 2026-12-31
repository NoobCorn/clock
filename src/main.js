// Starting point of the website: loads saved data, connects the features, starts the timers.
import { updateClock } from './features/clock/clock.js';
import { setupPaper } from './features/paper/paper.js';
import { applySettings, setupSettings } from './features/settings/settings.js';
import { setupTaskForm } from './features/tasks/task-form.js';
import { clearOldCompletedTasks, renderTasks } from './features/tasks/task-list.js';
import { loadTasks } from './features/tasks/task-store.js';
import { setupAlarmSounds } from './features/timer/alarm.js';
import { setupTimer, showSavedTimer, startTimerUpdates } from './features/timer/timer.js';
import { state } from './state.js';
import { loadSettings } from './storage.js';
import { setupControls } from './ui/controls.js';
import { selectMode, setupModeButtons } from './ui/mode.js';
import { setupPanels } from './ui/panels.js';

function start() {
  // 1. Saved data
  loadSettings();
  loadTasks();
  clearOldCompletedTasks();

  // 2. Buttons and inputs
  setupPanels();
  setupSettings();
  setupAlarmSounds();
  setupModeButtons();
  setupTimer();
  setupTaskForm();
  setupPaper();
  setupControls();

  // 3. First drawing
  updateClock();
  applySettings();
  showSavedTimer();
  selectMode(state.mode);
  renderTasks();

  // 4. Regular updates
  setInterval(updateClock, 100);
  setInterval(() => {
    clearOldCompletedTasks();
    renderTasks();
  }, 30000);
  startTimerUpdates();
}

try {
  start();
} finally {
  // The page stays hidden until the saved theme is applied, so that it never flashes white.
  document.documentElement.classList.remove('app-loading');
}
