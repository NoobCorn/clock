# Architecture

Clock is a static website: plain HTML, CSS and JavaScript modules, with no framework, no server and
no compilation. The browser loads `index.html`, which loads the stylesheets and `src/main.js`, which
imports everything else. The only outside service is Google Fonts.

## Folders

```text
index.html                 All page content, including the text of the paper
src/
  main.js                  Start here: loads saved data, connects the features, starts the timers
  state.js                 The shared state: settings and the timer's current values
  storage.js               The only file that reads or writes localStorage
  config/                  Lists to extend: themes, fonts, alarm sounds
  features/
    clock/
      clock.js             Draws the time, date and tab title
      flip-clock.js        The flip style and its animation
      word-clock.js        Turns a time into words                        (pure)
      time-progress.js     Day/week/year bars
      progress-math.js     Calculates those percentages                   (pure)
    timer/
      timer.js             Start, pause, reset, countdown, time inputs, tab title
      timer-ring.js        Size and progress of the ring
      timer-units.js       Hours/minutes/seconds calculations             (pure)
      alarm.js             Choosing, previewing and ringing the alarm
    tasks/
      task-store.js        Owns the task list; every change goes through it and is saved
      task-rules.js        Sorting, overdue, due dates, colours           (pure)
      task-list.js         Draws the list; complete and delete
      task-form.js         Add a task (name → date → time); clear all
      task-drag.js         Drag and drop
    settings/
      settings.js          Connects the settings panel to the state
      appearance.js        Theme, gradient and font
    paper/
      paper.js             Opening, closing, reading progress, fade-in
  ui/
    controls.js            Shows the main buttons, hides them after 5 seconds
    mode.js                Switches between clock and timer
    panels.js              Opens and closes the side panels
  utils/audio.js           Generates tones with the browser's Web Audio
  styles/                  One stylesheet per area
tests/unit/                Tests for the files marked (pure)
tests/browser/             Tests that use the website like a visitor
scripts/build-site.js      Prepares the files to publish
```

"Pure" files only calculate: they never touch the page or saved data, so they can be tested without
a browser. Put new calculations in such a file.

## How data flows

```text
click or typing ──▶ feature module ──▶ state.js / task-store.js ──▶ storage.js ──▶ localStorage
                          │
                          └──▶ updates the page
```

There is no automatic updating: the function that changes a value also updates the page and saves.
For a setting, that is three steps, for example in `settings.js`:

```js
state.showSeconds = !state.showSeconds; // 1. change the state
updateSecondsToggle(); //                  2. update the page
saveSettings(); //                         3. save
```

For tasks, call a function from `task-store.js` (it saves), then `renderTasks()`.

### Starting up

`main.js` loads the saved data, connects the buttons, draws everything once, and starts the regular
updates. `<html>` has the class `app-loading` until this is done, which hides the page. Without it,
visitors would briefly see a white page before their theme is applied. If the page stays empty, a
JavaScript file did not load; the browser's console says which.

### Regular updates

| Every                     | What                                                                 |
| ------------------------- | -------------------------------------------------------------------- |
| 100 ms                    | Redraw the clock, unless the timer is showing                        |
| 250 ms                    | Update the tab title for a running timer, also in background tabs    |
| 30 s                      | Clear finished tasks on a new day; redraw the list for overdue tasks |
| frame (while timer is on) | Countdown and ring, only while the timer is showing                  |

The timer remembers when it should end (`timerEndAt`) and calculates what is left, so it does not
drift.

## Saved data

Everything is in `localStorage`, in the visitor's browser. **Visitors already have data in this
format.** Do not rename keys or fields. If a format has to change, keep reading the old one, as
`loadSettings` does for the removed `vintage` clock style, and add a test.

### `clockSettings`: JSON object

| Field                                                     | Values                                  | Default        |
| --------------------------------------------------------- | --------------------------------------- | -------------- |
| `mode`                                                    | `clock`, `timer`                        | `clock`        |
| `theme`                                                   | A `name` from `config/themes.js`        | `Midnight`     |
| `font`                                                    | A `name` from `config/fonts.js`         | `Inter`        |
| `clockStyle`                                              | `minimal`, `large`, `flip`, `word`      | `minimal`      |
| `showSeconds`, `showDate`                                 | true or false                           | true           |
| `timeFormat`                                              | `'12'`, `'24'` (text)                   | `'12'`         |
| `timezone`                                                | `local`, or a name such as `Asia/Tokyo` | `local`        |
| `gradientOn`, `gradientMovement`                          | true or false                           | false          |
| `gradientStyle`                                           | `linear`, `diagonal`, `radial`          | `linear`       |
| `showDayProgress`, `showWeekProgress`, `showYearProgress` | true or false                           | false          |
| `alarmSound`                                              | A `name` from `config/alarm-sounds.js`  | `Classic Beep` |
| `lastSetHours`, `lastSetMinutes`, `lastSetSeconds`        | Numbers: the last timer duration        | 0, 5, 0        |

Because names are saved, renaming a theme or font needs the same care as renaming a field.

### `clockTasks`: JSON list

```json
[{ "id": 1, "name": "Essay", "due": "2026-03-14T03:59:00.000Z", "completed": false }]
```

`due` is a UTC date and time, or `null`. The order of the list is the order chosen by dragging.

### `clockTasksLastClearDay`: text

The last day finished tasks were cleared, such as `Wed Mar 11 2026`.

A running timer is not saved: after a reload, only its duration is restored.

## Styles

`index.html` loads the stylesheets in a fixed order. When two rules are equally specific, the later
one wins, so keep the order; `themes.css` is last on purpose. Colours come from variables such as
`--text-primary`, declared in `base.css` and set by `appearance.js` when a theme is chosen.

Each file ends with its own small-screen rules (`@media`, mostly 768 pixels and narrower).

## Publishing

`npm run build` copies `index.html` and `src/` to `dist/clock/` and renames `src/` after its
contents, for example `src-74c37796/`. Browsers keep files for several minutes, and a mix of old and
new modules would break the page; with a new name, each version of the page always loads its own
files. It also lists all modules in the published `index.html`, so that browsers download them together
instead of one after another. The site is published under `/clock/`, so all paths must be relative.

## Where to add things

| You want to add… | Do this                                                                                              |
| ---------------- | ---------------------------------------------------------------------------------------------------- |
| A theme          | `config/themes.js`, and a `.theme-…` class in `styles/themes.css`                                    |
| A font           | `config/fonts.js`, a `.font-…` class in `styles/themes.css`, the fonts link in `index.html`          |
| An alarm sound   | `config/alarm-sounds.js`                                                                             |
| A setting        | `state.js`, `saveSettings` in `storage.js`, the control in `index.html` and `settings.js`            |
| A new feature    | Its own folder in `features/` with a `setup…` function called from `main.js`, and its own stylesheet |
