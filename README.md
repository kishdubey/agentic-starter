# Agentic Starter

Give Claude Code, Codex and OpenCode the same project instructions, engineering playbooks and verification commands. A Markdown wiki keeps decisions and evidence available when you switch agents. The optional Next.js app includes a working health check and browser tests.

**[Use this template](https://github.com/kishdubey/agentic-starter/generate)** · [First project checklist](docs/dogfooding.md) · [Agent instructions](AGENTS.md)

## Start a project

1. Create a repository with the link above, choose its visibility and clone **your new repository**. Use Git with symlinks enabled on macOS, Linux or the WSL Linux filesystem.
2. Use Node.js 22.24.0 with npm. From the root, run `npm run verify:quick`. This checks the agent files, wiki and starter regression tests with Node alone.
3. **Keeping the web app?** Run `npm ci --prefix web` and `npm run verify`. Start it with `npm --prefix web run dev`, open [localhost:3000](http://localhost:3000) and click **Check service health**.
4. **Using another stack?** Delete `web/` in your generated repo. Root verification and CI skip the web steps automatically. Remove the npm entry for `/web` in [Dependabot](.github/dependabot.yml) and add your product checks to `verify` in [package.json](package.json).
5. Open your checkout in an installed agent client. Try this first task.

> Read AGENTS.md and use project-wiki to find the review workflow. Cite the source record, locate the Pstack bug-fix playbook and run npm run verify. Report the results without editing files.

On your first pull request, confirm **Verify** starts automatically. If it doesn’t, follow the [Actions recovery steps](docs/dogfooding.md#if-no-check-appears).

Replace the sample project knowledge and this README as your project takes shape. Changes to the template reach new repositories. Bring updates into existing projects through reviewed changes.

## Choose a client

Claude Code and Codex can use their own sign-ins. For a local model, run Ollama alongside OpenCode 2 and select a downloaded, tool-capable `ollama/…` model. [OpenCode models](https://opencode.ai/docs/models)

For a shared interface, enable your clients in **T3 Code → Settings → Providers** and start in **Supervised** mode. [t3.json](t3.json) defaults new threads to Git worktrees. Each task gets its own checkout. Processes can still share credentials, network access and ports. Give each worktree its own development data and use one writer per task. [T3 permissions](https://t3.codes/docs/permission-modes)

For local-only work, configure Ollama on loopback with `OLLAMA_NO_CLOUD=1`, set T3's background text generation to a local endpoint and restrict network access. Agent Reach sends URLs to an external service. [Ollama settings](https://docs.ollama.com/faq) · [T3 text generation](https://t3.codes/docs/text-generation)

## What agents can use

| Tool | When to use it |
| --- | --- |
| [Pstack](third_party/pstack/PROVENANCE.md) | Ask for `poteto-mode` to investigate a bug, design a change or plan verification. Delegation depends on your client. |
| [LLM Wiki](knowledge/index.md) | Use `project-wiki` to look up evidence or update a page. Record lasting choices in [decision records](docs/decisions/). |
| [UI Skills](third_party/ui-skills/PROVENANCE.md) | Use `baseline-ui` for Tailwind polish, `improve-ui` for an audit and `fixing-accessibility` for accessibility. Follow the project's [web design guide](web/DESIGN.md) when present. |
| [Agent Reach](.agents/skills/project-agent-reach/SKILL.md) | Use `project-agent-reach` to read a public page when built-in browsing falls short. |

## Read a public page

The launcher uses Agent Reach 1.6.2 on your PATH or runs the [official GitHub release](https://github.com/Panniantong/Agent-Reach/releases/tag/v1.6.2) with [uvx](https://docs.astral.sh/uv/getting-started/installation/). It sends the URL to Jina Reader. Use public URLs only and keep signed links and credentials out of requests.

```sh
npm run --silent reach -- version
npm run --silent reach -- web read https://example.com
```

## Verify changes

| Command from the root | Coverage |
| --- | --- |
| `npm run verify:quick` | Skill metadata, references and mirrors, wiki integrity and regression tests |
| `npm run verify` | Quick checks plus Biome, TypeScript, Vitest and production build when web is present |
| `npm run verify:e2e` | Playwright against the most recent production build on port 4173 |

Before the first browser run, install Chromium with `npm --prefix web exec -- playwright install chromium`. Rebuild with `npm run verify` after changes. [GitHub Actions](.github/workflows/verify.yml) runs verification and browser tests on pull requests, pushes to main and manual dispatch.

To deploy the web app on Vercel, select `web` as the root and use the Next.js preset with Node 22. Check `/api/health` on the preview. The endpoint reports HTTP service liveness. Add your own dependency checks when you introduce a database.

## License

[MIT](LICENSE). The bundled [Pstack](third_party/pstack/LICENSE) and [UI Skills](third_party/ui-skills/LICENSE) files retain their upstream notices.
