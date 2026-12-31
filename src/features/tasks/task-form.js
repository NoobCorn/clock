// The bottom of the to-do panel: adding a task (name, then date, then time) and clearing the list.
import { buildDue, timeInputValue, todayDateInputValue } from './task-rules.js';
import { renderTasks } from './task-list.js';
import { addTask, clearTasks, saveTasks } from './task-store.js';

const newTaskInput = document.getElementById('newTaskInput');
const addTaskBtn = document.getElementById('addTaskBtn');
const addTaskRow = document.getElementById('addTaskRow');
const addTaskTimeStep = document.getElementById('addTaskTimeStep');
const dateSubStep = document.getElementById('dateSubStep');
const timeSubStep = document.getElementById('timeSubStep');
const dateFieldError = document.getElementById('dateFieldError');
const timeFieldError = document.getElementById('timeFieldError');
const newTaskDateInput = document.getElementById('newTaskDateInput');
const newTaskTimeInput = document.getElementById('newTaskTimeInput');
const skipDateBtn = document.getElementById('skipDateBtn');
const nextDateBtn = document.getElementById('nextDateBtn');
const skipTimeBtn = document.getElementById('skipTimeBtn');
const setTaskTimeBtn = document.getElementById('setTaskTimeBtn');
const clearTasksBtn = document.getElementById('clearTasksBtn');
const clearConfirm = document.getElementById('clearConfirm');
const cancelClearBtn = document.getElementById('cancelClearBtn');
const confirmClearBtn = document.getElementById('confirmClearBtn');

// The task being added, kept while the visitor chooses a date and time.
let pendingTaskName = null;
let pendingDueDateStr = null;

export function setupTaskForm() {
  addTaskBtn.addEventListener('click', startAddTask);
  newTaskInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') startAddTask();
  });
  skipDateBtn.addEventListener('click', skipDueDate);
  nextDateBtn.addEventListener('click', goToTimeStep);
  newTaskDateInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') goToTimeStep();
  });
  newTaskDateInput.addEventListener('input', () => dateFieldError.classList.remove('show'));
  skipTimeBtn.addEventListener('click', skipDueTime);
  setTaskTimeBtn.addEventListener('click', setDueTime);
  newTaskTimeInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') setDueTime();
  });
  newTaskTimeInput.addEventListener('input', () => timeFieldError.classList.remove('show'));

  clearTasksBtn.addEventListener('click', () => {
    clearTasksBtn.classList.add('hidden');
    clearConfirm.classList.add('active');
  });
  cancelClearBtn.addEventListener('click', hideClearConfirm);
  confirmClearBtn.addEventListener('click', () => {
    clearTasks();
    renderTasks();
    hideClearConfirm();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') saveTasks();
  });
  window.addEventListener('beforeunload', saveTasks);
  window.addEventListener('pagehide', saveTasks);
}

function startAddTask() {
  const name = newTaskInput.value.trim();
  if (!name) return;
  pendingTaskName = name;
  pendingDueDateStr = null;
  newTaskInput.value = '';
  addTaskRow.classList.add('hidden');
  addTaskTimeStep.classList.add('active');
  showDateSubStep();
}

function showDateSubStep() {
  dateSubStep.style.display = 'flex';
  timeSubStep.style.display = 'none';
  newTaskDateInput.value = '';
  newTaskDateInput.min = todayDateInputValue();
  dateFieldError.classList.remove('show');
  newTaskDateInput.focus();
}

function showTimeSubStep() {
  dateSubStep.style.display = 'none';
  timeSubStep.style.display = 'flex';
  newTaskTimeInput.value = '';
  timeFieldError.classList.remove('show');
  if (pendingDueDateStr === todayDateInputValue()) {
    newTaskTimeInput.min = timeInputValue(new Date());
  } else {
    newTaskTimeInput.removeAttribute('min');
  }
  newTaskTimeInput.focus();
}

function skipDueDate() {
  finalizeNewTask(null, null);
}

function goToTimeStep() {
  const dateVal = newTaskDateInput.value;
  if (!dateVal) {
    finalizeNewTask(null, null);
    return;
  }
  if (dateVal < todayDateInputValue()) {
    dateFieldError.classList.add('show');
    return;
  }
  pendingDueDateStr = dateVal;
  showTimeSubStep();
}

function skipDueTime() {
  finalizeNewTask(pendingDueDateStr, null);
}

function setDueTime() {
  const timeVal = newTaskTimeInput.value;
  if (timeVal && pendingDueDateStr === todayDateInputValue()) {
    const [hh, mm] = timeVal.split(':').map(Number);
    const candidate = new Date();
    candidate.setHours(hh, mm, 0, 0);
    if (candidate.getTime() < Date.now()) {
      timeFieldError.classList.add('show');
      return;
    }
  }
  finalizeNewTask(pendingDueDateStr, timeVal);
}

function resetAddTaskUI() {
  pendingTaskName = null;
  pendingDueDateStr = null;
  addTaskRow.classList.remove('hidden');
  addTaskTimeStep.classList.remove('active');
  newTaskInput.focus();
}

function finalizeNewTask(dateStr, timeStr) {
  if (pendingTaskName) {
    addTask(pendingTaskName, buildDue(dateStr, timeStr));
    renderTasks();
  }
  resetAddTaskUI();
}

function hideClearConfirm() {
  clearConfirm.classList.remove('active');
  clearTasksBtn.classList.remove('hidden');
}
