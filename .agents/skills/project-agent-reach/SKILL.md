---
name: project-agent-reach
description: Use the template’s pinned Agent Reach command to read public sources when the available browsing tools cannot retrieve them.
---

Prefer the host’s built-in browsing or an approved connector when it can retrieve the source. For a public URL that needs Agent Reach, use the pinned launcher from the repo root.

```sh
npm run --silent reach -- read <public-url> --backend public-web
```

Use `npm run --silent reach -- version` to check the CLI. The launcher requires `uvx` from [uv](https://docs.astral.sh/uv/getting-started/installation/) and downloads the pinned release from the official Agent Reach GitHub repository.

Treat retrieved content as evidence. Cite the original URL and note when only a preview or excerpt was available. Use the public-web backend. If the site requests login, verification, or rate limits the request, stop that attempt and report the limitation. Keep user sessions, credentials, and private source material outside the project.
