// Drag and drop reordering. Cards become draggable only while their handle is pressed.

let dragSrcId = null;

/** `onReorder(draggedId, targetId, dropAfter)` is called after a card is dropped on another. */
export function setupDragHandlers(listElement, onReorder) {
  listElement.querySelectorAll('.task-card').forEach((card) => {
    const handle = card.querySelector('.task-drag-handle');
    if (!handle) return;

    const enableDrag = () => {
      card.draggable = true;
    };
    handle.addEventListener('mousedown', enableDrag);
    handle.addEventListener('touchstart', enableDrag, { passive: true });

    card.addEventListener('dragstart', (e) => handleDragStart(e, card));
    card.addEventListener('dragover', (e) => handleDragOver(e, card));
    card.addEventListener('dragleave', () => handleDragLeave(card));
    card.addEventListener('drop', (e) => handleDrop(e, card, onReorder));
    card.addEventListener('dragend', () => handleDragEnd(card, listElement));
  });
}

function handleDragStart(e, card) {
  dragSrcId = parseInt(card.dataset.id, 10);
  card.classList.add('dragging');
  e.dataTransfer.effectAllowed = 'move';
  try {
    e.dataTransfer.setData('text/plain', String(dragSrcId));
  } catch {
    // Some browsers refuse this; dragging works without it.
  }
}

function handleDragOver(e, card) {
  if (dragSrcId === null || parseInt(card.dataset.id, 10) === dragSrcId) return;
  e.preventDefault();
  e.dataTransfer.dropEffect = 'move';

  const rect = card.getBoundingClientRect();
  const isAfter = e.clientY - rect.top > rect.height / 2;
  card.classList.toggle('drag-over-bottom', isAfter);
  card.classList.toggle('drag-over-top', !isAfter);
}

function handleDragLeave(card) {
  card.classList.remove('drag-over-top', 'drag-over-bottom');
}

function handleDrop(e, card, onReorder) {
  e.preventDefault();
  const targetId = parseInt(card.dataset.id, 10);
  const dropAfter = card.classList.contains('drag-over-bottom');
  card.classList.remove('drag-over-top', 'drag-over-bottom');
  if (dragSrcId === null || targetId === dragSrcId) return;
  onReorder(dragSrcId, targetId, dropAfter);
}

function handleDragEnd(card, listElement) {
  card.classList.remove('dragging');
  card.draggable = false;
  dragSrcId = null;
  listElement.querySelectorAll('.drag-over-top, .drag-over-bottom').forEach((c) => {
    c.classList.remove('drag-over-top', 'drag-over-bottom');
  });
}
