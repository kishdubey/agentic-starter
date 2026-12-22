# Agentic Starter

Start a project where **Claude Code, Codex, and local models** share the same instructions, workflows, and checks. This GitHub template includes **Pstack** for engineering playbooks, a **Git-backed LLM Wiki** for project knowledge, **Agent Reach** for public-source research, and **UI Skills** for interface work. An optional **Next.js** app is included.

**[Use this template →](https://github.com/kishdubey/agentic-starter/generate)**

## Get started

1. Click **Use this template**, name your new repository, and choose its visibility.
2. Clone your new repo. With Node.js 22.24.0 installed, run this from the repo root.

   ```sh
   npm run verify
   ```

   This checks the agent configuration and wiki using Node alone. It needs no dependency install or model account.
3. Open the repo in Claude Code, Codex, or OpenCode. To manage all three from one interface, open it in T3 Code Desktop and enable the clients you use in **Settings → Providers**. T3 opens new threads in separate Git worktrees by default. [T3 setup](https://t3.codes/docs)
4. Give your agent a task and a concrete acceptance check. Try “Read `AGENTS.md`, find how agents work in this repo using the wiki, and run `npm run verify`.”

Use macOS, Linux, or WSL with the repo on its Linux filesystem so Git can preserve the Claude skill symlinks.

## What you get

| Component | What it does |
| --- | --- |
| [Shared instructions](AGENTS.md) | Give every agent the same project rules and verification command. [Claude’s entry point](CLAUDE.md) imports the shared instructions. |
| [Pstack](third_party/pstack/PROVENANCE.md) | Provides pinned playbooks for investigating bugs, designing features, and proving changes work. Ask your agent to use `poteto-mode` for substantial tasks. |
| [LLM Wiki](knowledge/index.md) | Gives agents durable context in Markdown. Use `project-wiki` to query it or update pages with cited source records. [Wiki schema](knowledge/SCHEMA.md) |
| [Agent Reach](https://github.com/Panniantong/Agent-Reach) | Adds a pinned launcher and the `project-agent-reach` skill for reading public sources when built-in browsing comes up short. |
| [UI Skills](third_party/ui-skills/PROVENANCE.md) | Includes six pinned skills for UI design reviews, accessibility, metadata, and motion performance. |
| [T3 worktrees](t3.json) | Give each writing task a separate checkout and a **Verify** action. For independent review, pass a second agent the exact commit, acceptance checks, and results. |
| [GitHub Actions](.github/workflows/verify.yml) | Runs core verification and the web build on pull requests and pushes to `main`. The [issue](.github/ISSUE_TEMPLATE/task.md) and [PR](.github/pull_request_template.md) templates capture acceptance checks and evidence. |
| [Optional Next.js app](web/) | Gives web projects a buildable TypeScript starting point with a health endpoint. |

## Research public sources with Agent Reach

Ask your agent to use `project-agent-reach` for a public link its built-in browser cannot read. To try the pinned Agent Reach CLI from the terminal, install [uv](https://docs.astral.sh/uv/getting-started/installation/) and run these commands from the repo root.

```sh
npm run --silent reach -- version
npm run --silent reach -- read https://example.com --backend public-web
```

The first invocation downloads the pinned GitHub release. Agent Reach is optional for project setup and verification. [Agent Reach v1.6.2](https://github.com/Panniantong/Agent-Reach/releases/tag/v1.6.2)

## Use the UI skills

Ask your agent to use `baseline-ui` when building or polishing a screen, `improve-ui` to review an existing interface, or `fixing-accessibility` for an accessibility pass. The skills are already in the template. [Bundled skills and source pin](third_party/ui-skills/PROVENANCE.md) · [UI Skills registry](https://github.com/ibelick/ui-skills)

## Run a local model

Install OpenCode 2 and Ollama on the same machine. Download a tool-capable model that fits your available memory, then select the `ollama/…` model in OpenCode. To use it from T3, enable the OpenCode provider and select that model for your thread. [OpenCode local models](https://opencode.ai/docs/models) · [T3 OpenCode setup](https://t3.codes/docs/providers-opencode)

For local inference, keep Ollama on loopback and set `OLLAMA_NO_CLOUD=1`. T3 configures background text generation, such as thread titles, separately. Set that endpoint locally too if you use T3 for sensitive work. For strict local-only operation, run OpenCode directly under network restrictions and verify egress. [Ollama settings](https://docs.ollama.com/faq) · [T3 text generation](https://t3.codes/docs/text-generation)

## Start the optional web app

```sh
npm ci --prefix web
npm --prefix web run dev
```

Open [localhost:3000](http://localhost:3000) for the starter page. The health endpoint is `/api/health`. Run `npm run verify:web` for the production build and type check.

To deploy on Vercel, import your project and set the root directory to `web` with the Next.js preset and Node.js 22. The starter runs without a database. When your app needs persistent data, add Postgres with reviewed migrations and keep preview data and credentials separate from production. [Vercel plans](https://vercel.com/docs/plans) · [Drizzle PostgreSQL setup](https://orm.drizzle.team/docs/get-started/postgresql-new) · [Neon branching](https://neon.com/docs/introduction/branching)

If your project uses another stack, remove `web/` and its `verify-web` npm script and CI job. Add your product checks to the shared verification workflow.

## License

The starter is available under the [MIT License](LICENSE). The bundled [Pstack](third_party/pstack/LICENSE) and [UI Skills](third_party/ui-skills/LICENSE) files retain their upstream MIT licenses and attribution.
