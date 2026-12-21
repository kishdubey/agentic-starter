# Agentic Starter

A GitHub template for Claude Code, Codex, and OpenCode with Pstack, a project wiki, and an optional Next.js web profile.

## Start a project

1. Extract the ZIP with a symlink-preserving tool such as macOS or Linux `unzip`. Open `agentic-starter/` and run `npm run verify` with Node 22.24.0 or a compatible newer release. The root check needs zero installed packages.
2. Run `git init -b main`, then review and commit the files. To reuse it across projects, push to a GitHub repo you own and enable **Template repository** in Settings.
3. Add the repo to T3 Code Desktop. Enable Claude Code, Codex and OpenCode under **Settings → Providers**. Use your native Claude and Codex sign-ins. Keep **Supervised** mode for everyday work.
4. Start a worktree thread from an issue with a clear outcome and acceptance checks. For substantial changes, ask for `poteto-mode`. For a knowledge lookup, ask for `project-wiki`. Run **Verify** from the project actions.
5. Before using real repo content, confirm each provider can find the skills in a new worktree. A starter smoke task is “Read AGENTS.md, locate the project-wiki entry point, then run npm run verify and report its output.” For Pstack, also ask it to locate and read its bug-fix playbook.

Use one writer per task. For an independent review, send the reviewer the issue, exact commit SHA, acceptance checks and verification results. Let the writer apply accepted findings.

## Local model lane

Install OpenCode 2 and Ollama on the same host as T3. Choose a downloaded, tool-capable Ollama model that fits available RAM, enable OpenCode in T3, and select the corresponding `ollama/…` model in the OpenCode picker. Compare the same short test in OpenCode's terminal if model discovery or tooling behaves differently. See [T3's OpenCode setup](https://t3.codes/docs/providers-opencode) and [OpenCode local models](https://opencode.ai/docs/models).

Keep Ollama on loopback and configure `OLLAMA_NO_CLOUD=1` for local inference. T3 handles background generation for titles, branches and other text independently. Configure its text generation with a local endpoint before using sensitive material. For a strict local-only boundary, run OpenCode directly under network restrictions and verify egress. See [Ollama settings](https://docs.ollama.com/faq) and [T3 text generation](https://t3.codes/docs/text-generation).

## Optional web profile

```sh
npm ci --prefix web
npm --prefix web run dev
npm run verify:web
```

The profile has a landing page and a liveness endpoint at `/api/health`. It uses the pinned Next.js App Router and TypeScript. To deploy, import the GitHub repo into Vercel, choose the **web** root directory, select Next.js and Node 22, and use the production deployment and its PR preview to check the health endpoint. Vercel's Hobby tier is for qualifying personal projects. See [Vercel plans](https://vercel.com/docs/plans).

For persistent product data, add Drizzle and Neon Postgres in `web/`. Keep reviewed SQL migrations under `web/db/migrations/`. Use a local disposable Postgres database for development and CI. Use separate production and synthetic preview projects, a pooled runtime URL and a separate migrator credential. Run migrations once per trusted release and link the deployments to exact Git commits. The provided web profile has no mapping to a live database or provider account. See [Drizzle PostgreSQL setup](https://orm.drizzle.team/docs/get-started/postgresql-new) and [Neon branching](https://neon.com/docs/introduction/branching).

For a long-running container or worker, Railway can run the Next.js standalone build. The portable artifacts are the source, lockfile and PostgreSQL migrations. See [Next.js standalone output](https://nextjs.org/docs/app/api-reference/config/next-config-js/output).

If your project uses another stack, remove `web/` and the `verify-web` CI job and npm script. Extend the existing verification command with your product checks.

## What ships

| Path | Purpose |
| --- | --- |
| `AGENTS.md` | Project rules and verification |
| `CLAUDE.md` | Imports the shared rules for Claude Code |
| `.agents/skills/` | Pinned Pstack skill tree and project wiki skill |
| `.claude/skills/` | Relative links to the same skill directories |
| `knowledge/` | Source records, index, synthesized pages, schema and update log |
| `docs/decisions/` | Durable architecture decisions |
| `t3.json` | Worktree default and Verify action |
| `.github/` | GitHub Actions and issue/PR templates |
| `web/` | Optional buildable Next.js profile |

[Third-party provenance](third_party/pstack/PROVENANCE.md) documents the exact Pstack version and license. Use a filesystem and Git client with symlink support. On Windows, use WSL and keep the checkout on its Linux filesystem. If agent discovery shows duplicate IDs, disable the other Pstack installation in that client's active settings before testing this copy.
