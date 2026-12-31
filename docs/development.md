# Development guide

Written for someone who has not done this before. Setting up is needed once per computer.

## Set up

1. Install [Git](https://git-scm.com/downloads), [Node.js](https://nodejs.org/) (the version marked
   LTS) and [VS Code](https://code.visualstudio.com/).
2. In VS Code, press `Ctrl+Shift+P` (Mac: `Cmd+Shift+P`), choose **Git: Clone** and paste
   `https://github.com/NoobCorn/clock.git`. Pick a folder, then **Open**.
3. VS Code offers to install the recommended extensions. Accept.
4. Open the terminal with **Terminal → New Terminal** and run these one at a time:

   ```bash
   npm ci
   ```

   ```bash
   npx playwright install chromium
   ```

`npm ci` downloads the exact tool versions listed in `package-lock.json` into `node_modules/`. The
second command downloads the browser used by the tests. Neither is part of the website.

## Run and preview

Press `F5`. VS Code starts a small web server and opens the website in Chrome. (For Edge, choose
**Website in Edge** in the **Run and Debug** panel first.)

Or run this in the terminal, and open http://127.0.0.1:5173/ yourself:

```bash
npm run dev
```

- After saving a file, refresh the browser. The website does not reload by itself.
- Stop the server with `Ctrl+C` in its terminal.
- Settings and tasks you make here are separate from those on the live website, because browsers
  store them per address.
- To test on a phone-sized screen, open the browser's developer tools (`F12`) and turn on the
  device toolbar.

## Debug

Start with `F5`, then click to the left of a line number in a file in `src/`. A red dot appears,
and the website pauses when it reaches that line, so that you can see the values. Errors appear in
VS Code's **Debug Console**, or in the browser under `F12` → **Console**.

## Check your work

| Command              | When                                                              |
| -------------------- | ----------------------------------------------------------------- |
| `npm run test:quick` | While working                                                     |
| `npm run check`      | Before a pull request; the same checks as on GitHub               |
| `npm run format`     | If the formatting check complains (saving in VS Code does it too) |

In VS Code these are also under **Terminal → Run Task**.

There are two kinds of tests. `tests/unit/` checks calculations, without a browser.
`tests/browser/` uses the website like a visitor would, both the source files and the version that
gets published. To watch the browser tests run:

```bash
npx playwright test --ui
```

After a failure, this opens a report with screenshots:

```bash
npx playwright show-report
```

## Work with Claude Code in VS Code

1. Install the **Claude Code** extension by Anthropic (it is among the recommended extensions) and
   sign in with your Claude account.
2. Open this project's folder, then open Claude with the Claude icon.
3. Claude reads `CLAUDE.md`, which loads the project rules from `AGENTS.md`. You do not need to
   explain the project again.

Requests that work well:

- One change at a time: "On a new branch, fix KI-1 from the known issues."
- Say what should stay the same: "Only change the timer."
- For something bigger, ask for a plan first: "Explain how you would do this. Do not change
  anything yet."
- Ask for proof: "Run `npm run check` and show me the result."

Look at the changes in the **Source Control** panel before you commit them. If you do not
understand one, ask Claude to explain it.

## When something goes wrong

| Problem                                            | Solution                                                          |
| -------------------------------------------------- | ----------------------------------------------------------------- |
| The page is empty after double-clicking index.html | Use `F5` or `npm run dev`                                         |
| The page is empty with the server running          | Press `F12`; the Console names the file with the mistake          |
| "Port 5173 is already in use"                      | The server is already running in another terminal; use or stop it |
| "Executable doesn't exist" when testing            | Run `npx playwright install chromium`                             |
| "http-server is not recognized / not found"        | Run `npm ci`                                                      |
| You want to throw away changes to a file           | **Source Control** → right-click the file → **Discard Changes**   |
