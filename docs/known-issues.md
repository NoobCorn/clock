# Known issues

Bugs and limitations that are known and not fixed yet. The first four existed in version 0.1.0 and
were left alone on purpose when the code was reorganized. Each has a test in
`tests/browser/known-issues.spec.js` that is expected to fail until the bug is fixed.

## Bugs

### KI-1: The timer stops when you switch to the clock

Start the timer, switch to **Clock**, and wait: the alarm never rings. Back on **Timer**, the numbers
are frozen, although the button says it is running.

_Cause:_ `animateRing` in `src/features/timer/timer.js` stops when the timer is not showing, and
nothing starts it again. _Workaround:_ pause and reset, and stay on the timer. **Fix this first.**

### KI-2: Reset can forget the original duration

Start a 5:00 timer, pause at 4:58, click into a time box and out again, then reset: it shows 4:58
instead of 5:00.

_Cause:_ leaving a time box runs `refreshTimerFromInputs`, which saves the time that is left as the
chosen duration.

### KI-3: Tasks with a due date cannot be reordered

They have a drag handle, but go back to their old place when dropped.

_Cause:_ `renderTasks` always sorts tasks with due dates by date. Either the handle or the sorting has
to go; that is a design decision.

### KI-4: The wrong gradient style is highlighted after a reload

With **Radial** or **Diagonal** saved, the settings panel highlights **Linear**. The background itself
is right.

_Cause:_ nothing in `src/features/settings/appearance.js` highlights the saved style at the start.

## Found by reading the code, not reproduced

- **KI-5: The alarm can be late in a background tab.** The countdown uses `requestAnimationFrame`,
  which browsers pause in background tabs. The alarm would ring only when you return to the tab.
- **KI-6: The main buttons are hard to use with a keyboard.** Settings, Tasks and Paper appear when
  the mouse moves. Reaching them with the Tab key does not make them visible.

## Content

- **KI-7: Typing mistakes in the paper**, such as "wheter", "cneter", "noteced", "availale", "the can
  bring" and "Psychology Compas". The text belongs to the owner, so assistants should not correct it
  unasked.

## Leftovers

- **KI-8: Unused styles** at the end of the main rules in `src/styles/timer.css` (`.timer-input`,
  `.time-input-group`, `.button-group`, `.btn`, `.mode-content`). They do no harm.

## Limitations

- Settings and tasks exist only in one browser. Clearing the browser's data deletes them, and there
  is no backup or sync.
- A running timer is lost when the page is reloaded.
- The page needs JavaScript, and shows nothing without it.
- Without internet access to Google Fonts, the page uses the fonts of the computer. Google can see
  that a visitor's browser asked for the fonts.
- Automatic tests use Chromium only. Firefox, Safari and real phones are not tested.
