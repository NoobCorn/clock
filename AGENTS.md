# Instructions for AI coding assistants

This is the single source of project instructions. `CLAUDE.md` only imports this file, so change
instructions here.

## The project

Clock is a calm clock website with a timer, a to-do list, display settings and a built-in research
paper ("Designing for a Calmer Start"). It is live at https://noobcorn.github.io/clock/.

It is an early-stage, ongoing project. The owner directs it, has limited coding experience, and
works through AI assistants. Explain things in plain language, and say what to click or type.

## Read first

| Before you…                                | Read                                         |
| ------------------------------------------ | -------------------------------------------- |
| change anything in `src/` or `index.html`  | [docs/architecture.md](docs/architecture.md) |
| fix a bug, or wonder if something is a bug | [docs/known-issues.md](docs/known-issues.md) |
| propose another tool, library or structure | [docs/decisions.md](docs/decisions.md)       |
| commit, open a pull request or release     | [CONTRIBUTING.md](CONTRIBUTING.md)           |
| touch time-management or research topics   | [docs/research/](docs/research/README.md)    |
| help with GitHub or Pages settings         | [docs/github-setup.md](docs/github-setup.md) |

## Ask the owner first

Get explicit approval in the current conversation before you:

- merge into `main`, push to `main`, deploy, or publish a release (merging into `main` deploys)
- add a dependency that ships to visitors, or any major development tool
- change the architecture: a framework, a build step, a backend, moving files between areas
- rename or change the format of anything in `localStorage` (visitors already have data saved)
- add analytics, tracking, accounts, or anything that collects data or sends it elsewhere
- change the wording of the paper, or redesign something that was not part of the request

## Product boundaries

- Do not add features nobody asked for. Suggest them in your reply instead.
- Do not assume the Pomodoro technique or any other time management method. The direction is
  undecided and will come from the owner and the research in `docs/research/`.
- Everything a visitor saves stays in their own browser.

## How to work

1. Work on a branch, never directly on `main`: `feat/…`, `fix/…`, `refactor/…`, `docs/…`,
   `chore/…` or `experiment/…`.
2. Make the smallest change that does the job. Leave unrelated files and code alone. If you notice
   another problem, report it or add it to `docs/known-issues.md`; do not fix it along the way.
3. Follow the structure that exists: plain HTML, CSS and JavaScript modules, no framework.
4. Add or update tests for behaviour you change. Never weaken, skip or delete a test just to make
   it pass. If a test is really wrong, explain why before changing it.
5. Run `npm run check`, look at the result in a browser, and report honestly: what passed, what
   failed, and what you could not verify.
6. Update the documentation in the same change (see below).

## Commands

| Command              | What it does                                                    |
| -------------------- | --------------------------------------------------------------- |
| `npm ci`             | Install the tools                                               |
| `npm run dev`        | Serve the website at http://127.0.0.1:5173/                     |
| `npm run test:quick` | Unit tests, and browser tests on the source files               |
| `npm run check`      | Everything GitHub checks: lint, formatting, all tests           |
| `npm run format`     | Fix formatting                                                  |
| `npm run build`      | Create the files to publish in `dist/clock/` (GitHub does this) |

The browser tests need Chromium once: `npx playwright install chromium`.

## Rules that are easy to break

- `localStorage` is only touched in `src/storage.js`; tasks are only changed through
  `src/features/tasks/task-store.js`.
- Keep the order of the stylesheets in `index.html`. `themes.css` must stay last.
- Use relative paths (`src/…`, never `/src/…`): the site lives under `/clock/`.
- `index.html` stays in the main folder, and refers to code only as `src="src/…"` or
  `href="src/…"`; the build script relies on that.
- Escape anything a visitor typed before putting it in `innerHTML` (see `escapeHTML`).
- A test marked `test.fail` describes a known bug. Change it to `test` when you fix that bug.

## Keep the documentation true

| If you change…                                        | Update                                   |
| ----------------------------------------------------- | ---------------------------------------- |
| files, module responsibilities, data flow, saved data | `docs/architecture.md`                   |
| something a visitor can notice                        | `CHANGELOG.md`, under Unreleased         |
| a known bug, or you find a new one                    | `docs/known-issues.md`                   |
| a tool, or a decision someone may question later      | `docs/decisions.md`                      |
| commands, workflow or GitHub settings                 | the guide concerned, and the table above |
