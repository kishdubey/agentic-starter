# Agentic Starter

Give Claude Code, Codex and OpenCode the same project instructions, engineering playbooks and verification commands. A Markdown wiki keeps decisions and evidence available when you switch agents. The optional Next.js app includes a working health check and browser tests.

**[Use this template](https://github.com/kishdubey/agentic-starter/generate)** · [First project checklist](docs/dogfooding.md) · [Agent instructions](AGENTS.md)

## Start a private project

Use Node.js 22.24.0 with npm, Git with symlinks enabled, and [GitHub CLI](https://cli.github.com/) signed in with `gh auth login`. Run this from the directory where you want your project folder.

```sh
npx --yes https://github.com/kishdubey/agentic-starter/archive/e4810301d12e9df54faaf200d182951b6ef17bc0.tar.gz my-app
```

Choose **Full** for Next.js, **Core** for an API or library, or **Lite** for a small Node.js script. Press Enter for Full. To skip the prompt, append `--profile core`, `--profile lite` or `--profile full`. Use `owner/my-app` to target an organization where you can create and administer private repositories.

The command creates a private GitHub repository, clones it into `./my-app`, runs `npm run setup` and verifies the selected profile. Full installs the locked web dependencies. Core and Lite commit and push the trimmed project using your GitHub login and noreply address. Run `cd my-app` when it finishes.

If a step fails after creation, your repo and any local files remain available. Resume at the reported step using the commands below. The creator refuses to overwrite an existing directory.

## Manual setup or public projects

1. Create a repository with the link above, choose its visibility and clone **your new repository**. Use Git with symlinks enabled on macOS, Linux or the WSL Linux filesystem.
2. Use Node.js 22.24.0 with npm. For a **private repository**, sign in to the [GitHub CLI](https://cli.github.com/) with `gh auth login` and run `npm run setup` in the new clone before the first push. Public projects can run `npm run verify:quick` directly.
3. Choose a [profile](docs/profiles.md) before adding your own files. Omit `--apply` to preview changes.
4. Run `npm run verify` after the setup step below. Review and commit profile changes in your new repository.

| Profile | Best for | Setup |
| --- | --- | --- |
| Full (default) | Next.js apps | `npm ci --prefix web` |
| Core | APIs and libraries with Pstack and the wiki | `npm run profile -- core --apply` |
| Lite | Small Node.js scripts with a single test | `npm run profile -- lite --apply` |

For Full, run `npm --prefix web run dev`, open the URL printed in your terminal and click **Check service health**. [Parallel checkouts](docs/worktrees.md) get separate ports and local environment files. Full and Core also support [disposable PostgreSQL](docs/database.md).

Try this first task in Full or Core.

> Read AGENTS.md and use project-wiki to find the review workflow. Cite the source record, locate the Pstack bug-fix playbook and run npm run verify. Report the results without editing files.

**What setup does.** The command uses your GitHub admin access once to save the existing enabled state of Actions, then runs local checks. It only writes to a private `origin` generated from this template with default Actions permissions and no workflow history. It never disables Actions or installs a background service. See the [setup details](docs/dogfooding.md#private-repository-setup).

On your first pull request, confirm **Verify** starts automatically. If it doesn’t, follow the [Actions recovery steps](docs/dogfooding.md#if-no-check-appears).

Replace the sample project knowledge and this README as your project takes shape. Changes to the template reach new repositories. Bring updates into existing projects through reviewed changes.

## Choose a client

Claude Code and Codex can use their own sign-ins. For a local model, run Ollama alongside OpenCode 2 and select a downloaded, tool-capable `ollama/…` model. [OpenCode models](https://opencode.ai/docs/models)

For a shared interface, enable your clients in **T3 Code → Settings → Providers** and start in **Supervised** mode. [t3.json](t3.json) defaults new threads to Git worktrees. Each task gets its own checkout. Processes can still share credentials, network access and ports. Use one writer per task. External services need their own isolation. [T3 permissions](https://t3.codes/docs/permission-modes)

For local-only work, configure Ollama on loopback with `OLLAMA_NO_CLOUD=1`, set T3's background text generation to a local endpoint and restrict network access. Agent Reach sends URLs to an external service. [Ollama settings](https://docs.ollama.com/faq) · [T3 text generation](https://t3.codes/docs/text-generation)

## What agents can use

Run `npm run skills -- list` for the installed inventory or `npm run skills -- updates` to compare upstream versions. [Skill maintenance](docs/skills.md) covers removal, review and measuring context use.

| Tool | When to use it |
| --- | --- |
| [Pstack](third_party/pstack/PROVENANCE.md) | Ask for `poteto-mode` to investigate a bug, design a change or plan verification. Delegation depends on your client. |
| [LLM Wiki](knowledge/index.md) | Use `project-wiki` to look up evidence or update a page. Record lasting choices in [decision records](docs/decisions/). |
| [UI Skills](third_party/ui-skills/PROVENANCE.md) | When installed, use `baseline-ui` for Tailwind polish, `improve-ui` for an audit and `fixing-accessibility` for accessibility. Follow the project's [web design guide](web/DESIGN.md) when present. |
| [Agent Reach](scripts/reach.mjs) | When installed, use `project-agent-reach` to read a public page when built-in browsing falls short. |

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
| `npm run verify:e2e` | Playwright against the most recent production build on a temporary loopback port |

Before the first browser run, install Chromium with `npm --prefix web exec -- playwright install chromium`. Rebuild with `npm run verify` after changes. [GitHub Actions](.github/workflows/verify.yml) runs verification and browser tests on pull requests, pushes to main and manual dispatch.

To deploy the web app on Vercel, select `web` as the root and use the Next.js preset with Node 22. Check `/api/health` on the preview. The endpoint reports HTTP service liveness. Add your own dependency checks when you introduce a database.

## License

[MIT](LICENSE). The bundled [Pstack](third_party/pstack/LICENSE) and [UI Skills](third_party/ui-skills/LICENSE) files retain their upstream notices.
