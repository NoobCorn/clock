import { sizeTimerRing } from '../features/timer/timer-ring.js';
import { state } from '../state.js';
import { saveSettings } from '../storage.js';
import { showControls } from './controls.js';

const clockDisplayEl = document.getElementById('clockDisplay');
const timerDisplayEl = document.getElementById('timerDisplay');

export function setupModeButtons() {
  document.querySelectorAll('.mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectMode(btn.dataset.mode);
      showControls();
    });
  });
}

/** Switches between the clock (`clock`) and the timer (`timer`). */
export function selectMode(mode) {
  state.mode = mode;

  document.querySelectorAll('.mode-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.mode === mode);
  });

  clockDisplayEl.style.display = mode === 'timer' ? 'none' : '';
  timerDisplayEl.classList.toggle('active', mode === 'timer');

  if (mode === 'timer') {
    requestAnimationFrame(sizeTimerRing);
    if (!state.timerRunning) document.title = 'Timer';
  }

  saveSettings();
}
