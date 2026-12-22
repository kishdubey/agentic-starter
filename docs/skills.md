# Maintaining bundled skills

| Command | Result |
| --- | --- |
| `npm run skills -- list` | Lists installed skills by group and counts UTF-8 bytes in each `SKILL.md` frontmatter block, including its delimiters. The total counts each canonical skill once. Clients may render or load different metadata. |
| `npm run skills -- updates` | Queries GitHub for the latest releases or default-branch commit for installed groups with an upstream pin. Reports pin differences and links to the comparisons for review. |
| `npm run skills -- remove ui` | Previews removal of bundled UI skills. |
| `npm run skills -- remove reach` | Previews removal of the Agent Reach skill. The standalone `npm run reach` launcher remains available. |

Add `--apply` to a removal command to remove tracked skill files and Claude symlinks and stage the deletions. Apply requires a Git checkout and refuses local modifications, untracked files, and ignored files in the selected paths. Review the resulting diff and run `npm run verify`. The Pstack workflows and project wiki remain available in the Full and Core profiles.

The [manifest](../scripts/skill-manifest.json) records ownership and pins. When updating a pin, review the upstream diff and license, preserve supporting files, and update the manifest and relevant provenance in the same change. Keep both clients' skill entries in sync. A GitHub request failure leaves the local files intact and produces a nonzero exit after the other checks.
