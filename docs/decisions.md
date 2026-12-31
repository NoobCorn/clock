# Decisions

Why the project is built this way. Add an entry when you make a choice that someone may question
later. If a decision changes, keep the old entry and say what replaced it.

## 1. Plain HTML, CSS and JavaScript

The site is small, has no accounts or server, and works well. A framework (React, Next.js) or
TypeScript would add concepts and upkeep without solving a current problem. **Reconsider when**
the same page parts must be kept in sync in many places, or the site needs several pages with shared
content.

## 2. No bundler

Browsers load the modules directly, so what you see in the browser is what is in `src/`. The site
loads about 27 small script files. Compared to one file, a first visit needs one extra trip to the
server before anything shows (about 0.1 to 0.2 seconds on a normal connection). **Reconsider when** loading becomes
noticeably slow or the site needs a library from npm. Vite would then be the natural choice, and the
module structure can stay the same.

## 3. A small build script for publishing

It gives `src/` a new name for each version, so that browsers never mix old and new files, and makes
them download all modules at once. See
[architecture](architecture.md#publishing).

## 4. `index.html` stays in the main folder

It works with both ways of publishing on GitHub Pages (from a branch, or with GitHub Actions). That
makes switching between them safe.

## 5. Only development tools as dependencies

ESLint (finds mistakes), Prettier (formatting), Playwright (browser tests) and http-server (local
server). None of them reach visitors. Unit tests use the test runner that comes with Node.js.
Playwright has a fixed version because each version needs its own matching browser.

## 6. No commit hooks

Checks run on GitHub for every pull request, where they cannot be skipped by accident. Hooks that
block commits on your own computer are confusing when you are learning Git.

## 7. No screenshot tests

Fonts are drawn slightly differently on Windows, Mac and Linux, so screenshots made on one fail on
another. The tests check behaviour and important styles instead. Look at visual changes yourself.

## 8. Branches from `main`, without `develop`

See [CONTRIBUTING.md](../CONTRIBUTING.md).
