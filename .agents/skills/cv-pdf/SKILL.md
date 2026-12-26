---
name: cv-pdf
description: Generate or inspect a local CV PDF, diagnose split entries, missing downloads, blank pages or calendar annotations.
---

For a review, [inspect the existing PDF](#inspect-an-existing-pdf) without rebuilding. Report unavailable artifacts.

## Generate a PDF

Confirm the [active source](../../../docs/architecture/sources.md) across commands. A previous single-command `--profile` does not persist. Use a local folder through `RESUME_LOCAL_PATH` for the entire run. Check [prerequisites](../../../docs/development/setup.md).

Run `npm run cv:validate` and `npm run pdf`. Inspect the chosen download in `public/cv/`. Use `npm run serve` to preview it. A later regular build clears local downloads.

## Inspect an existing PDF

Check identity, A4 dimensions, entry order and links. Verify the [source metadata](../../../docs/architecture/pdf.md#source-metadata) against the selected publication level. Compare page count and breaks with the web preview. Flag clipped text, orphan headings, blank pages or a page added by a single short item. Check [line budgets](../cv-compose/references/line-budgets.md) for new drafts. Use the [editorial guidelines](../cv-compose/references/editorial.md) to assess whether the extra space is justified. Inspect the first and last day hints when activity is present. For renderer changes use [fictional print fixtures](../../../docs/testing/README.md). See [cv-publish](../cv-publish/SKILL.md) for releases.

## Resolve mixed columns

1. Inspect [reading order](../../../docs/architecture/pdf.md#reading-order) on the final download. Start with the tags and the name. For each article check the employer or project, dates, role, description and technologies together.
2. If a reader mixes columns, compare the [content-order modes](../../../docs/architecture/pdf.md#reader-diagnostics) on the same page. Confirm spaces in names and headings. Keep page boundaries when checking continuations.
3. If associations remain unclear, check the website and its published Markdown when available. Distinguish PDF evidence from additional biography details. Leave unresolved facts open.
4. Report the reader, mode, affected page and recovery result. Fix generation regressions before release. Preserve the layout and avoid duplicate or hidden text.
