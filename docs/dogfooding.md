# First project checklist

Start with one real change you expect to use again. A good web task is to show the last successful health-check time and preserve it across a failed retry.

## First session

- Generate a repository and clone it. Record the starting SHA, client and model versions, time to first passing verification and any setup fixes.
- In each client, start a fresh thread and run the README prompt. Confirm the agent can cite the wiki source, open the Pstack playbook and execute verification. Record any missing skills. Use the same checkout state for each attempt.
- Give one agent the issue and acceptance checks. For the sample feature, check the initial state, success, failure and retry. Add a browser assertion for each changed behavior.
- Ask a second client to review the exact commit in read-only mode. Pass the issue, base and head SHAs, acceptance checks and test results. Have the writer address confirmed findings.
- Open a PR. Confirm the workflow starts automatically and checks the latest commit. In a disposable branch, try a broken wiki link, confirm CI fails and remove the link. Enable required checks after confirming the job name on your repo.

## Private repository setup

Run `npm run setup` once in a fresh, trusted GitHub.com clone before choosing a profile. Use a signed-in GitHub CLI with repository administration access. The command reads the Git origin, verifies the template ID and saves only `enabled=true` through the [Actions permissions API](https://docs.github.com/en/rest/actions/permissions#set-github-actions-permissions-for-a-repository). It checks that the policy stayed identical. This worked in a private trial where automatic delivery had previously been unreliable. GitHub does not guarantee that saving the setting fixes every trigger issue.

The template button copies files. It cannot run an admin operation in a new owner's account. Setup works in a developer shell or a trusted cloud shell with Git, Node and GitHub CLI. No maintainer token is involved. If the repository has a custom policy or prior workflow runs, setup leaves it alone. With no admin access, use `npm run verify:quick` locally and ask the owner to check Actions.

## If no check appears

Look for **Actions → Verify** on the latest PR commit. Check for merge conflicts, a disabled workflow or a commit message that skips CI. A queued or failing run means the trigger already worked.

In two private repositories generated from this template, GitHub reported Actions as enabled but created no runs on pushes or PRs. Refreshing the repository setting restored both triggers.

1. If the repository is idle and you have admin access, open **Settings → Actions → General**. Record the current Actions permissions. Respect any organization restrictions.
2. Disable Actions for the repository and save. Immediately restore the previous policy and save again. This affects every workflow in the repository. Toggling just **Verify** did not fix our trial.
3. Reopen a test PR or push another commit to it. Confirm a `pull_request` run for the latest SHA and a `push` run after merging to `main`. Check both before requiring `verify`.

For a one-off test of a trusted branch, select **Actions → Verify → Run workflow** and choose the branch. This checks the branch alone. It does not confirm automatic delivery or test GitHub’s proposed merge.

## Scorecard

Keep one row per attempt in your own project. Count failures and timeouts. Record subscription quotas separately from metered charges.

| Task and SHA | Client and model | First pass accepted? | Wall minutes | Human minutes | Metered USD | Failure or follow-up |
| --- | --- | --- | ---: | ---: | ---: | --- |
| | | | | | | |

Calculate human minutes per accepted change by dividing all hands-on minutes, including corrections and failed attempts, by accepted changes. Track first-pass accepts divided by attempts. Report the sample size. With zero accepted changes, leave cost per acceptance undefined.

For a two-week trial, spend week one shipping one feature and a preview. In week two, try two independent worktrees and swap reviewers. For a controlled comparison, use four small edits, four fixes and four cross-cutting tasks per client. Rotate client order and keep the starting SHA, checks and 20-minute limit fixed. Treat this as a pilot.

Initial targets are under five minutes to passing verification, under 30 minutes to a preview, 75% first-pass acceptance and 90% handoffs completed without re-explaining the task. Adjust targets after measuring your baseline.

## After each change

Turn recurring mistakes into tests. Record decisions with their reasons, update wiki pages when durable knowledge changes and add a skill only for a procedure worth repeating. Check whether the next agent can recover the lesson from the repository alone.
