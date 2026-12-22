---
name: project-agent-reach
description: Use the template’s pinned Agent Reach command to read public sources when the available browsing tools cannot retrieve them.
---

Prefer the host’s built-in browsing or an approved connector when it can retrieve the source. Run the pinned launcher from the repo root with a public HTTP(S) URL.

```sh
npm run --silent reach -- web read https://example.com
```

Use `npm run --silent reach -- version` to check the CLI. The launcher uses Agent Reach 1.6.2 from your PATH when present. Otherwise, `uvx` runs that version from the official Agent Reach GitHub release. If needed, put [uv](https://docs.astral.sh/uv/getting-started/installation/) on your PATH.

The web command sends the URL to the anonymous Jina Reader service. Pass only URLs intended for public access. Keep credentials, signed URLs, private source material, and user sessions outside this workflow. If the site requests login or verification, or rate limits the request, stop and report the limitation.

Treat retrieved content as evidence. Cite the original URL and note when only a preview or excerpt was available.
