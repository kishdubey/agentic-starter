# Agent workflow

Reviewed: 2026-12-21

Give one writer a worktree and a task with acceptance checks. Run `npm run verify:quick` during edits and `npm run verify` before handoff. Web changes also need `npm run verify:e2e` against the new build.

Pass the reviewer the issue, base and head SHAs, acceptance checks and test results. The reviewer reports findings and the writer makes corrections. Record recurring failures in tests and durable findings in the wiki.

## Sources

- [Starter configuration](../raw/starter-configuration.md)
