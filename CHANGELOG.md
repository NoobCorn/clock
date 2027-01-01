# Changelog

Changes that matter to visitors or to development, newest first. Version numbers are explained in
[CONTRIBUTING.md](CONTRIBUTING.md#versions-and-releases).

## Unreleased

### Changed

- The code moved from one `index.html` into separate files in `src/`. The website looks and works
  the same, and saved settings and tasks are kept.
- The website will be published by GitHub Actions, only after automatic checks pass.

### Added

- Automatic tests, linting and formatting, a VS Code setup, and documentation.

### Fixed

- A saved theme or font that no longer exists does not stop the page from starting. Midnight and
  Inter are used instead, and other settings and tasks are kept.

## 0.1.0

The original single-file website: clock, timer, to-do list, settings and paper.
