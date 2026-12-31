import { compareByDue, computeDueTiers, formatDueLabel, isOverdue } from './task-rules.js';
import { setupDragHandlers } from './task-drag.js';
import {
  clearCompletedOnNewDay,
  deleteTask,
  getTasks,
  moveTask,
  toggleTask,
} from './task-store.js';

const todoBody = document.getElementById('todoBody');
const todoProgressText = document.getElementById('todoProgressText');
const todoProgressPct = document.getElementById('todoProgressPct');
const todoProgressFill = document.getElementById('todoProgressFill');

const CHECK_SVG =
  '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>';
const FLAG_SVG =
  '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M5 3v18h1.5v-6.5h9.7l-1.4-3.25L16.2 8H6.5V3H5z"/></svg>';
const HANDLE_SVG =
  '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"></line><line x1="4" y1="12" x2="20" y2="12"></line><line x1="4" y1="17" x2="20" y2="17"></line></svg>';
const TRASH_SVG =
  '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6"></path><path d="M14 11v6"></path><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path></svg>';

// The task whose card is currently asking "Delete …?".
let pendingDeleteId = null;

/** Redraws the whole list. Call after every change to the tasks. */
export function renderTasks() {
  const tasks = getTasks();
  const active = tasks.filter((t) => !t.completed);

  const overdueTasks = active.filter(isOverdue).sort((a, b) => new Date(a.due) - new Date(b.due));

  const otherTasks = active.filter((t) => !isOverdue(t)).sort(compareByDue);

  const completedTasks = tasks.filter((t) => t.completed).sort(compareByDue);

  const tierMap = computeDueTiers(otherTasks.filter((t) => t.due));

  const sections = [];
  if (overdueTasks.length) {
    sections.push(`
            <div class="todo-section">
                <div class="todo-section-label overdue-label">Overdue</div>
                ${overdueTasks.map((t) => taskCardHTML(t)).join('')}
            </div>
        `);
  }
  if (otherTasks.length) {
    sections.push(`
            <div class="todo-section" id="reorderableTasksSection">
                <div class="todo-section-label">Tasks</div>
                ${otherTasks.map((t) => taskCardHTML(t, tierMap[t.id])).join('')}
            </div>
        `);
  }
  if (completedTasks.length) {
    sections.push(`
            <div class="todo-section">
                <div class="todo-section-label">Completed</div>
                ${completedTasks.map((t) => taskCardHTML(t)).join('')}
            </div>
        `);
  }

  todoBody.innerHTML =
    sections.join('') || '<div class="todo-section-label">No tasks yet — add one below</div>';

  todoBody.querySelectorAll('.task-checkbox').forEach((btn) => {
    btn.addEventListener('click', () => toggleTaskComplete(parseInt(btn.dataset.id, 10)));
  });

  todoBody.querySelectorAll('.task-delete-btn').forEach((btn) => {
    btn.addEventListener('click', () => requestDeleteTask(parseInt(btn.dataset.deleteId, 10)));
  });

  todoBody.querySelectorAll('[data-cancel-delete]').forEach((btn) => {
    btn.addEventListener('click', cancelDeleteTask);
  });

  todoBody.querySelectorAll('[data-confirm-delete]').forEach((btn) => {
    btn.addEventListener('click', () => confirmDeleteTask(parseInt(btn.dataset.confirmDelete, 10)));
  });

  setupDragHandlers(todoBody, reorderTasks);
  updateProgress();
}

/** Runs at start and every 30 seconds. */
export function clearOldCompletedTasks() {
  if (clearCompletedOnNewDay()) renderTasks();
}

function taskCardHTML(task, tier) {
  if (task.id === pendingDeleteId) {
    return `
            <div class="task-card delete-confirm" data-id="${task.id}">
                <div class="task-delete-confirm-text">Delete "${escapeHTML(task.name)}"? This can't be undone.</div>
                <div class="task-delete-confirm-actions">
                    <button class="time-step-btn skip" data-cancel-delete="${task.id}">Cancel</button>
                    <button class="time-step-btn danger" data-confirm-delete="${task.id}">Delete</button>
                </div>
            </div>
        `;
  }

  const overdue = isOverdue(task);
  let dueLine = '';
  if (task.due) {
    const label = formatDueLabel(task.due);
    if (overdue) {
      dueLine = `<div class="task-due tier-red">Overdue &middot; ${label}</div>`;
    } else {
      const tierClass = tier ? `tier-${tier}` : '';
      dueLine = `<div class="task-due ${tierClass}">Due ${label}</div>`;
    }
  }
  const sideIcon = task.completed
    ? ''
    : overdue
      ? `<span class="task-side-icon flag-high">${FLAG_SVG}</span>`
      : `<span class="task-side-icon task-drag-handle" title="Drag to reorder">${HANDLE_SVG}</span>`;
  return `
        <div class="task-card ${task.completed ? 'completed' : ''}" data-id="${task.id}" draggable="false">
            <button class="task-checkbox ${task.completed ? 'checked' : ''}" data-id="${task.id}" aria-label="Toggle task complete">${CHECK_SVG}</button>
            <div class="task-info">
                <div class="task-name">${escapeHTML(task.name)}</div>
                ${dueLine}
            </div>
            ${sideIcon}
            <button class="task-delete-btn" data-delete-id="${task.id}" aria-label="Delete task">${TRASH_SVG}</button>
        </div>
    `;
}

function escapeHTML(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function updateProgress() {
  const tasks = getTasks();
  const total = tasks.length;
  const done = tasks.filter((t) => t.completed).length;
  const pct = total ? Math.round((done / total) * 100) : 0;
  todoProgressText.textContent = `${done} of ${total} tasks completed`;
  todoProgressPct.textContent = `${pct}%`;
  todoProgressFill.style.width = `${pct}%`;
}

function reorderTasks(srcId, targetId, dropAfter) {
  moveTask(srcId, targetId, dropAfter);
  renderTasks();
}

function toggleTaskComplete(id) {
  toggleTask(id);
  renderTasks();
}

function requestDeleteTask(id) {
  pendingDeleteId = id;
  renderTasks();
}

function cancelDeleteTask() {
  pendingDeleteId = null;
  renderTasks();
}

function confirmDeleteTask(id) {
  deleteTask(id);
  pendingDeleteId = null;
  renderTasks();
}
