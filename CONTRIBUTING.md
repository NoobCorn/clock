# How changes are made

`main` is the live website. Every change is made on its own branch, checked, and merged through a
pull request.

```text
main ──●─────────────●───▶ live website
        \           /
         ●───●───●     feat/new-idea → pull request → checks pass → merge
```

There is no permanent `develop` branch: with one person, it mostly means keeping two branches the
same. If several unfinished changes ever need to be tried together, make a temporary
`experiment/…` branch.

## 1. Make a branch

Start from an up-to-date `main`:

```bash
git switch main
git pull
git switch -c feat/short-description
```

| Start of the name | Use it for                                                    |
| ----------------- | ------------------------------------------------------------- |
| `feat/`           | Something new for visitors                                    |
| `fix/`            | A bug                                                         |
| `refactor/`       | Better code, same behaviour                                   |
| `docs/`           | Documentation or research notes                               |
| `chore/`          | Tools and settings                                            |
| `experiment/`     | Trying something that may be thrown away; not merged as it is |

If an experiment works, make a `feat/` branch and build it properly there. If not, delete it.

## 2. Change, look, commit

Run `npm run dev` and look at your change. Before you finish, run `npm run check`.

Write commit messages as `type: what it does`, in the present tense, using the branch names above
as types (plus `test`, `build` and `ci`):

```text
feat: add a quiet mode
fix: keep the timer running while the clock is showing
docs: add notes about attention research
```

One commit should be one idea. Small commits are easier to understand and to undo.

## 3. Open a pull request

```bash
git push -u origin feat/short-description
```

GitHub shows a button to open a pull request. Give it a title in the same `type: …` style and fill
in the short form. GitHub then runs the checks; a red cross means that something needs fixing. The
report of failed browser tests is attached to the run, under **Artifacts**.

GitHub Pages has only one live website, so there is no online preview of a branch. To try someone
else's branch, or one made by Claude in the cloud, run it on your computer:

```bash
git fetch
git switch name-of-the-branch
npm ci
npm run dev
```

## 4. Merge

Merging into `main` publishes the website within a few minutes. Use **Squash and merge**, which
turns the pull request into one commit that is easy to undo. Delete the branch afterwards.

AI assistants may prepare pull requests, but only the owner decides to merge.

## If something breaks

Open the merged pull request on GitHub and click **Revert**. That creates a new pull request that
undoes it; merge that one and the previous version is published again. Then look for the cause on a
`fix/` branch, without hurry.

## Versions and releases

Versions look like `0.2.1`. While the first number is 0, the project is still in development.

- **Middle number** (`0.1.0` → `0.2.0`): something new for visitors
- **Last number** (`0.2.0` → `0.2.1`): fixes, and changes that visitors do not notice

Every merge is published, so a release is a named point to go back to, not a separate deployment.
Make one when a group of changes feels complete:

1. On a `chore/release-0.2.0` branch, move the **Unreleased** notes in `CHANGELOG.md` under a new
   heading with the version and date. Run `npm version 0.2.0 --no-git-tag-version`.
2. Merge it as usual.
3. On GitHub: **Releases → Draft a new release**, create the tag `v0.2.0` on `main`, paste the
   notes, publish.
