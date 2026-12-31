import { state } from '../../state.js';

const ringProgress = document.getElementById('ringProgress');

const RING_RADIUS = 140;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const RING_CONTENT_RATIO = 0.9;

let ringResizeTimeout = null;

/** Fits the ring to the window and shrinks the time inputs so that they fit inside it. */
export function sizeTimerRing() {
  const col = document.querySelector('.timer-units-col');
  const wrap = document.querySelector('.timer-ring-wrap');
  if (!col || !wrap) return;

  const prevTransition = col.style.transition;
  col.style.transition = 'none';
  col.style.transform = 'scale(1)';
  void col.offsetWidth;

  const maxAllowed = Math.min(window.innerWidth * 0.8, window.innerHeight * 0.68);
  const diameter = Math.min(Math.max(maxAllowed, 220), 460);
  wrap.style.width = diameter + 'px';
  wrap.style.height = diameter + 'px';

  const rect = col.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) {
    col.style.transition = prevTransition;
    return;
  }
  const diagonal = Math.sqrt(rect.width * rect.width + rect.height * rect.height);
  const budget = diameter * RING_CONTENT_RATIO;
  const scale = diagonal > budget ? budget / diagonal : 1;

  col.style.transition = prevTransition;
  col.style.transform = `scale(${scale})`;
}

export function scheduleSizeTimerRing() {
  clearTimeout(ringResizeTimeout);
  ringResizeTimeout = setTimeout(sizeTimerRing, 100);
}

/** Shows how much time is left. Uses whole seconds unless a more precise value is given. */
export function updateRing(preciseSecondsRemaining) {
  ringProgress.style.strokeDasharray = `${RING_CIRCUMFERENCE}`;
  if (!state.timerTotal) {
    ringProgress.style.opacity = 0;
    ringProgress.style.strokeDashoffset = `${RING_CIRCUMFERENCE}`;
    return;
  }
  const remaining =
    preciseSecondsRemaining !== undefined ? preciseSecondsRemaining : state.timerTime;
  const remainingFraction = Math.max(0, remaining / state.timerTotal);
  ringProgress.style.opacity = 1;
  ringProgress.style.strokeDashoffset = `${RING_CIRCUMFERENCE * (1 - remainingFraction)}`;
}
