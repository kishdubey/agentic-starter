# Pstack provenance

The 53 skill directories under `.agents/skills/` other than `project-wiki` come from [Pstack v1.2.1](https://github.com/painhardcore/pstack/releases/tag/v1.2.1), commit [9cff01709d27e76b9ca26cbd89ecc5e75d61cf98](https://github.com/painhardcore/pstack/commit/9cff01709d27e76b9ca26cbd89ecc5e75d61cf98), a portable adaptation of Lauren Tan's [Cursor Pstack](https://github.com/cursor/plugins/tree/main/pstack).

The copy contains the complete skill tree, including its playbooks, principles and supporting files. It uses the skill-only installation described upstream, where steps requiring optional custom agents fall back to native or inline behavior.

Review the upstream diff and license when updating. Refresh the Claude skill links in the same pull request. The [MIT license](LICENSE) applies to this vendored material.
