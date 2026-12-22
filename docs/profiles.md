# Starter profiles

Choose a profile in a fresh clone of **your generated repository** before
adding project files. Full is the default.

| Profile | Contents |
| --- | --- |
| Full | Engineering and UI skills, wiki, Agent Reach, and a Next.js app with browser tests |
| Core | Engineering skills, wiki, Agent Reach, and database helper |
| Lite | Dependency-free Node.js script and test, minimal agent instructions, and verification in GitHub Actions |

Preview the files a profile changes, then apply it from a clean Git checkout.

```sh
npm run profile -- core
npm run profile -- core --apply
npm run verify
git status --short
```

Use `lite` in place of `core` to start with the Node.js script.
The command removes only tracked starter files. Ignored files such as local
environment files and installed dependencies stay on disk. Review the result
and commit it in your project repository.

Profile selection trims the existing checkout. Select Full by keeping the
original checkout. To recover removed starter files, use the original Git
commit or generate a fresh project. Lite removes the profile command itself.
