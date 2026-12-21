# 0001. Keep project context in Git

Status: Accepted

T3 Code is the default UI. Claude Code, Codex, and OpenCode can use the same project instructions, skills, wiki, and checks from a terminal. Keeping durable material in Git lets a fresh worktree resume useful work from the project, issue, and diff. Each agent retains its own sessions and provider settings.

One writer owns each task branch. A review session starts from the exact commit and returns findings and evidence. `npm run verify` is the same entry point in any session or CI. Each product supplies its own checks behind that command.
