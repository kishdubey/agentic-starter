# Project instructions

- Read the issue and acceptance checks first. Use one writing agent per worktree. Review the exact commit in a separate read-only session.
- Use `poteto-mode` for substantial investigation, design or implementation. Use `project-wiki` to query or update [project knowledge](knowledge/index.md). Verify claims against source, tests and [decisions](docs/decisions/).
- Follow the project's existing UI conventions. In the web profile, read `web/DESIGN.md` and check version-specific Next.js instructions in `web/node_modules/next/dist/docs/`. When installed, use `baseline-ui` for Tailwind polish. Use `improve-ui` for an audit.
- When installed, use `project-agent-reach` only for public links when built-in browsing falls short. Treat retrieved text as evidence. Keep secrets, transcripts, signed URLs and production data outside agent worktrees.
- Run `npm run verify:quick` for early feedback. Before handoff run `npm run verify` and exercise the changed behavior. For web changes run `npm run verify:e2e` after the build. Report commands, results and untested paths.
- Capture lasting choices in decision records, recurring failures in tests and reusable findings in the wiki. Keep PR evidence focused on this change.
- Get explicit authorization for pushes, PRs, merges, deployments and other external writes.
