const controls = document.getElementById('controls');
const modeControls = document.getElementById('modeControls');

let inactivityTimer = null;

export function setupControls() {
  document.addEventListener('mousemove', showControls);
}

/** Shows the buttons on the main screen and hides them again after 5 seconds without activity. */
export function showControls() {
  controls.classList.add('visible');
  modeControls.classList.remove('dimmed');
  clearTimeout(inactivityTimer);

  inactivityTimer = setTimeout(() => {
    controls.classList.remove('visible');
    modeControls.classList.add('dimmed');
  }, 5000);
}
