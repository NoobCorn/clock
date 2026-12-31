// Values currently shown on the cards, used to animate only the cards that change.
let lastFlipState = { hr: null, min: null, sec: null, ampm: null };

/** Call when another clock style is showing, so that the next flip clock starts fresh. */
export function resetFlipClock() {
  lastFlipState = { hr: null, min: null, sec: null, ampm: null };
}

function updateFlip(id, newVal, key) {
  if (lastFlipState[key] !== newVal) {
    const card = document.getElementById(id);
    if (card) {
      const flipper = document.createElement('div');
      flipper.className = 'flipper';
      flipper.innerHTML = `<div class="fc-front">${lastFlipState[key] || newVal}</div><div class="fc-back">${newVal}</div>`;
      card.appendChild(flipper);

      const valEl = card.querySelector('.fc-val');
      setTimeout(() => {
        if (valEl) valEl.textContent = newVal;
        flipper.remove();
      }, 500);
    }
    lastFlipState[key] = newVal;
  }
}

/** Draws the flip clock, or updates it. If the visible parts changed, it is rebuilt. */
export function renderFlipClock(parts) {
  const { timeDisplay, hrStr, minStr, secStr, ampm, showSeconds, showAmPm } = parts;
  const needsInit = !timeDisplay.querySelector('#fc-hr');

  if (needsInit) {
    let html = `
        <div class="flip-card" id="fc-hr"><div class="fc-val">${hrStr}</div></div>
        <span class="flip-sep">:</span>
        <div class="flip-card" id="fc-min"><div class="fc-val">${minStr}</div></div>
    `;
    if (showSeconds) {
      html += `
            <span class="flip-sep">:</span>
            <div class="flip-card" id="fc-sec"><div class="fc-val">${secStr}</div></div>
        `;
    }
    if (showAmPm) {
      html += `<span class="flip-ampm" id="fc-ampm">${ampm}</span>`;
    }
    timeDisplay.innerHTML = html;
    lastFlipState = { hr: hrStr, min: minStr, sec: secStr, ampm: ampm };
  } else {
    updateFlip('fc-hr', hrStr, 'hr');
    updateFlip('fc-min', minStr, 'min');

    if (showSeconds) {
      if (!document.getElementById('fc-sec')) {
        timeDisplay.innerHTML = '';
        return renderFlipClock(parts);
      }
      updateFlip('fc-sec', secStr, 'sec');
    } else if (document.getElementById('fc-sec')) {
      timeDisplay.innerHTML = '';
      return renderFlipClock(parts);
    }

    if (showAmPm) {
      if (!document.getElementById('fc-ampm')) {
        timeDisplay.innerHTML = '';
        return renderFlipClock(parts);
      }
      const ampmEl = document.getElementById('fc-ampm');
      if (ampmEl && lastFlipState.ampm !== ampm) {
        ampmEl.textContent = ampm;
        lastFlipState.ampm = ampm;
      }
    } else if (document.getElementById('fc-ampm')) {
      timeDisplay.innerHTML = '';
      return renderFlipClock(parts);
    }
  }
}
