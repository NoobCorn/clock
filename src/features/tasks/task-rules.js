// Pure rules about tasks: no page access, so they are easy to test.

export function isOverdue(task) {
  return !task.completed && task.due && new Date(task.due).getTime() < Date.now();
}

export function formatDueLabel(dueISO) {
  const due = new Date(dueISO);
  const timeStr = due.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  if (due.toDateString() === new Date().toDateString()) {
    return timeStr;
  }
  const dateStr = due.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
  return `${dateStr}, ${timeStr}`;
}

/** Colours due dates by order: the soonest third is red, then orange, then green. */
export function computeDueTiers(dueTasks) {
  const sorted = [...dueTasks].sort((a, b) => new Date(a.due) - new Date(b.due));
  const tierMap = {};
  sorted.forEach((t, idx) => {
    const pct = sorted.length > 1 ? idx / (sorted.length - 1) : 0;
    tierMap[t.id] = pct <= 0.34 ? 'red' : pct <= 0.67 ? 'orange' : 'green';
  });
  return tierMap;
}

/** Sort order: tasks with a due date first, soonest first. Others keep their order. */
export function compareByDue(a, b) {
  if (a.due && b.due) return new Date(a.due) - new Date(b.due);
  if (a.due) return -1;
  if (b.due) return 1;
  return 0;
}

/** Today as `YYYY-MM-DD`, the format used by date inputs. */
export function todayDateInputValue() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** `HH:MM` for a time input. */
export function timeInputValue(date) {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

/** Combines input values into a saved due date. Without a time, a task is due at 11:59 PM. */
export function buildDue(dateStr, timeStr) {
  if (!dateStr) return null;
  const [y, mo, d] = dateStr.split('-').map(Number);
  let hh = 23,
    mm = 59;
  if (timeStr) {
    [hh, mm] = timeStr.split(':').map(Number);
  }
  return new Date(y, mo - 1, d, hh, mm, 0, 0).toISOString();
}
