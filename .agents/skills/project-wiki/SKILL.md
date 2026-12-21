---
name: project-wiki
description: Query, ingest evidence into, or lint the repository's Git-backed project wiki.
---

Read [the wiki schema](../../../knowledge/SCHEMA.md) and [index](../../../knowledge/index.md).

- **Query.** Start from the index. Follow source links and check the current code or accepted decision where relevant. Cite paths and qualify conflicting or stale evidence.
- **Ingest.** Register an authorized source in `knowledge/raw/`. Update all affected pages, index any new pages, and append to the update log in the same change. Preserve disagreements and superseded claims with dates.
- **Lint.** Run `npm run wiki:lint`, then review whether claims still match the source and whether index descriptions are current. Ask before archiving or removing retained evidence.
