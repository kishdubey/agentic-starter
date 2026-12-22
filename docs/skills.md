# Maintaining bundled skills

| Command | Result |
| --- | --- |
| `npm run skills -- list` | Lists installed skills by group and counts UTF-8 bytes in each `SKILL.md` frontmatter block, including its delimiters. The total counts each canonical skill once. Clients may render or load different metadata. |
| `npm run skills -- updates` | Queries GitHub for the latest releases or default-branch commit for installed groups with an upstream pin. Reports pin differences and links to the comparisons for review. |
| `npm run skills -- remove ui` | Previews removal of bundled UI skills. |
| `npm run skills -- remove reach` | Previews removal of the Agent Reach skill. The standalone `npm run reach` launcher remains available. |

Add `--apply` to a removal command to remove tracked skill files and Claude symlinks and stage the deletions. Apply requires a Git checkout and refuses local modifications, untracked files, and ignored files in the selected paths. Review the resulting diff and run `npm run verify`. The Pstack workflows and project wiki remain available in the Full and Core profiles.

The [manifest](../scripts/skill-manifest.json) records ownership and pins. When updating a pin, review the upstream diff and license, preserve supporting files, and update the manifest and relevant provenance in the same change. Keep both clients' skill entries in sync. A GitHub request failure leaves the local files intact and produces a nonzero exit after the other checks.

## Review upgrades

The Verify workflow checks pull requests that add or modify skill files, mirrors, third-party material, the existing pin manifest or the Reach launcher. Have another repository owner, member or collaborator approve the latest commit. Submitting a review starts verification again. Removal-only changes do not require this approval. On a solo project, invite a reviewer before proposing an upgrade.

Require `verify` on the default branch to enforce the check. Direct pushes and manual workflow runs lack PR review context. Repository administrators control bypasses. The update command never installs anything.

## Measure client context

For an optional live comparison, use fresh checkouts with the same client version, model, settings and prompt. These commands send project context to your configured provider and may incur charges. Run only in a trusted project without secrets.

```sh
node scripts/benchmark-skills.mjs codex --send
node scripts/benchmark-skills.mjs claude --send
```

Compare input tokens within one client before and after pruning. The total includes client instructions, tools and cached input. It is not a measure of skill text alone. For Lite, invoke the script by absolute path from another checkout. For OpenCode with a local provider, inspect the provider’s prompt token count for the same prompt and model.
