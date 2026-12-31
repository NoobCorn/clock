// Opens and closes the side panels. Opening one closes the others.
import { openPaper } from '../features/paper/paper.js';
import { showControls } from './controls.js';

const settingsBtn = document.getElementById('settingsBtn');
const settingsPanel = document.getElementById('settingsPanel');
const closeSettings = document.getElementById('closeSettings');
const tasksBtn = document.getElementById('tasksBtn');
const todoPanel = document.getElementById('todoPanel');
const closeTodo = document.getElementById('closeTodo');
const paperBtn = document.getElementById('paperBtn');

export function setupPanels() {
  settingsBtn.addEventListener('click', () => {
    settingsPanel.classList.add('open');
    todoPanel.classList.remove('open');
    showControls();
  });

  closeSettings.addEventListener('click', () => {
    settingsPanel.classList.remove('open');
  });

  tasksBtn.addEventListener('click', () => {
    todoPanel.classList.add('open');
    settingsPanel.classList.remove('open');
    showControls();
  });

  closeTodo.addEventListener('click', () => {
    todoPanel.classList.remove('open');
  });

  paperBtn.addEventListener('click', () => {
    settingsPanel.classList.remove('open');
    todoPanel.classList.remove('open');
    openPaper();
    showControls();
  });

  document.addEventListener('click', (e) => {
    if (
      settingsPanel.classList.contains('open') &&
      !settingsPanel.contains(e.target) &&
      !settingsBtn.contains(e.target)
    ) {
      settingsPanel.classList.remove('open');
    }
  });
}
