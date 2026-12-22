# Project wiki schema

- [index.md](index.md) is the entry point. List each page in `pages/` with a short description.
- [raw/](raw/) contains source records. Retain authorized, appropriately licensed evidence as-is when suitable. Otherwise record its location, the date observed, and your own summary. Use top-level kebab-case Markdown filenames.
- [pages/](pages/) contains synthesized findings. Use top-level kebab-case Markdown filenames, a heading, a `Reviewed: YYYY-MM-DD` line, and a final `## Sources` section containing relative Markdown links to one or more raw source records. Use unquoted link destinations without spaces for local links.
- [log.md](log.md) records substantive changes as `- YYYY-MM-DD — summary`. Git keeps exact file history.
- Accepted decisions live in [docs/decisions](../docs/decisions/). Link to the decision and qualify old claims when evidence changes.
- Run `npm run wiki:lint`. It enforces the page format, index coverage, relative Markdown links across the wiki, and source references. Reviewers check meaning, evidence, and freshness.
