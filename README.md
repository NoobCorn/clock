# Clock

A calm clock for starting work without feeling rushed. The clock comes first; a timer, a to-do
list, settings and the research paper behind the design stay out of the way until you want them.

**Live website: https://noobcorn.github.io/clock/**

This is an early-stage project that is still being developed.

## What it does

- Clock in four styles (minimal, large, flip, words), 12 or 24 hour, with time zones and optional
  day, week and year progress
- Timer with a progress ring and six alarm sounds
- To-do list with due dates, drag-and-drop, and finished tasks that clear each day
- Ten themes, ten fonts and optional gradients
- The paper "Designing for a Calmer Start"

Settings and tasks are saved only in your own browser. There are no accounts and no tracking.

## Run it on your computer

You need [Git](https://git-scm.com/downloads) and [Node.js](https://nodejs.org/) 22 or newer.

```bash
git clone https://github.com/NoobCorn/clock.git
cd clock
npm ci
npm run dev
```

Then open http://127.0.0.1:5173/. Opening `index.html` by double-clicking does not work: browsers
only load JavaScript modules from a web server.

New to this? The [development guide](docs/development.md) goes through every step in VS Code.

## Documentation

| Document                                 | For                                         |
| ---------------------------------------- | ------------------------------------------- |
| [Development guide](docs/development.md) | Setting up, running, testing, using Claude  |
| [Contributing](CONTRIBUTING.md)          | Branches, commits, pull requests, releases  |
| [Architecture](docs/architecture.md)     | How the code is organized and what it saves |
| [Decisions](docs/decisions.md)           | Why it is built this way                    |
| [Known issues](docs/known-issues.md)     | Bugs and limitations                        |
| [GitHub setup](docs/github-setup.md)     | Publishing and protecting `main`            |
| [Research](docs/research/README.md)      | Notes for future ideas                      |
| [Changelog](CHANGELOG.md)                | What changed in each version                |
| [AGENTS.md](AGENTS.md)                   | Instructions for AI coding assistants       |
