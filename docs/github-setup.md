# GitHub setup

Settings that only the owner of the repository can change. They are needed once. The names of menus
are those of late 2026 and may move.

## 1. Publish with GitHub Actions

The website used to be published directly from the `main` branch, without any checks. The workflow in
`.github/workflows/deploy.yml` publishes it only after the checks pass.

**Do this just before merging the pull request that contains the workflow:**

1. Open **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **GitHub Actions**. There is nothing else to pick
   or save; ignore the suggested workflows.
3. Merge the pull request.
4. Open the **Actions** tab. The **Deploy** run should turn green within a few minutes.
5. Open https://noobcorn.github.io/clock/ and check it. Your settings and tasks should still be
   there.

The version that is online should stay online until the first deployment has finished.

**To go back** to the old way, choose **Deploy from a branch**, then `main` and `/ (root)`. That also
works with the new structure, but without the checks and the protection against mixed versions.

**If Deploy fails:** a failure in _checks_ means that a test found a problem; the old website stays
online. A failure in _deploy_ usually means that the Source setting is not **GitHub Actions**. Change
it, then use **Re-run failed jobs**.

## 2. Protect `main`

This makes a pull request with passing checks the only way to change the live website.

1. Open **Settings → Rules → Rulesets → New ruleset → New branch ruleset**.
2. Name it `Protect main`, and set **Enforcement status** to **Active**.
3. Leave the **Bypass list** empty, so that the rule also protects you from accidents.
4. Under **Target branches**, choose **Add target → Include default branch**.
5. Turn on:
   - **Restrict deletions**
   - **Block force pushes**
   - **Require a pull request before merging**, with **Required approvals** set to **0**. GitHub does
     not let you approve your own pull request, so 1 would lock you out.
   - **Require status checks to pass**. Click **Add checks** and search for **Lint, format and test**.
     It can only be found after the checks have run at least once, on any pull request.
6. Click **Create**.

To test it, change a file on GitHub while on `main`: it should only let you propose a pull request.

### If your plan does not allow this

Rulesets are free for public repositories, which this one is. If you make it **private** on a free
account, both the protection and GitHub Pages need a paid plan (GitHub Pro). In that case:

- Keep the habit: work on branches, and merge only pull requests with a green check. The checks still
  run and are still visible.
- The website remains protected in part: **Deploy** runs the checks itself and refuses to publish when
  they fail, even if someone pushed directly to `main`.
- The older **Settings → Branches → Add branch protection rule** has the same options, if you do not
  see Rulesets.

## 3. Optional: ask before every deployment

Merging publishes automatically. For one more confirmation, open **Settings → Environments →
github-pages**, turn on **Required reviewers** and add yourself. Leave **Prevent self-review** off.
Each deployment then waits until you click **Review deployments** in the Actions tab.

## 4. Optional: simpler merging

In **Settings → General → Pull Requests**, turn on **Automatically delete head branches**, and
choose **Pull request title** as the default message for squash merging.
