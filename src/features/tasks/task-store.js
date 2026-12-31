// Owns the task list. Change tasks only through these functions: each one also saves.
import { readSavedTasks, writeSavedTasks } from '../../storage.js';

let tasks = [];
let nextTaskId = 1;
let lastClearDay = new Date().toDateString();

export function getTasks() {
  return tasks;
}

export function loadTasks() {
  const saved = readSavedTasks();
  if (saved.tasks) {
    tasks = saved.tasks;
    nextTaskId = tasks.length ? Math.max(...tasks.map((t) => t.id)) + 1 : 1;
  }
  if (saved.lastClearDay) lastClearDay = saved.lastClearDay;
}

export function saveTasks() {
  writeSavedTasks(tasks, lastClearDay);
}

export function addTask(name, due) {
  tasks.push({ id: nextTaskId++, name, due, completed: false });
  saveTasks();
}

export function toggleTask(id) {
  const task = tasks.find((t) => t.id === id);
  if (!task) return;
  task.completed = !task.completed;
  saveTasks();
}

export function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  saveTasks();
}

export function clearTasks() {
  tasks = [];
  saveTasks();
}

export function moveTask(srcId, targetId, dropAfter) {
  const srcIdx = tasks.findIndex((t) => t.id === srcId);
  if (srcIdx === -1) return;
  const [moved] = tasks.splice(srcIdx, 1);
  const targetIdx = tasks.findIndex((t) => t.id === targetId);
  if (targetIdx === -1) {
    tasks.push(moved);
  } else {
    tasks.splice(dropAfter ? targetIdx + 1 : targetIdx, 0, moved);
  }
  saveTasks();
}

/** Removes finished tasks once per day. Returns whether any were removed. */
export function clearCompletedOnNewDay() {
  const today = new Date().toDateString();
  if (today === lastClearDay) return false;
  lastClearDay = today;
  const hadCompleted = tasks.some((t) => t.completed);
  tasks = tasks.filter((t) => !t.completed);
  saveTasks();
  return hadCompleted;
}
