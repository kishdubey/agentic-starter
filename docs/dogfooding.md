# First project checklist

Start with one real change you expect to use again. A good web task is to show the last successful health-check time and preserve it across a failed retry.

## First session

- Generate a repository and clone it. Record the starting SHA, client and model versions, time to first passing verification and any setup fixes.
- In each client, start a fresh thread and run the README prompt. Confirm the agent can cite the wiki source, open the Pstack playbook and execute verification. Record any missing skills. Use the same checkout state for each attempt.
- Give one agent the issue and acceptance checks. For the sample feature, check the initial state, success, failure and retry. Add a browser assertion for each changed behavior.
- Ask a second client to review the exact commit in read-only mode. Pass the issue, base and head SHAs, acceptance checks and test results. Have the writer address confirmed findings.
- Open a PR. Confirm the workflow starts automatically and checks the latest commit. In a disposable branch, try a broken wiki link, confirm CI fails and remove the link. Enable required checks after confirming the job name on your repo.

## If no check appears

Open **Actions → Verify** and look for a run on the latest PR commit. If there is none, confirm Actions is enabled, the workflow is active and the branch has no merge conflicts. For a trusted branch in your repository, choose **Run workflow** and select the PR branch. Compare the run’s commit with the PR head before relying on the result.

A manual run tests the selected branch. It does not prove automatic triggers work or test GitHub’s proposed merge. Confirm an automatic PR run before making `verify` a required check.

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
