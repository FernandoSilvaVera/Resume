# Catalogs

[Technologies](../../src/catalog/technologies.json) · [Sectors](../../src/catalog/sectors.json) · [Interface icons](../../src/catalog/icons.json)

Use a stable key, label and SVG path. Set `size` for nonstandard view boxes. Technologies require a hex color for each layer. Include any required attribution and license URL in `credit`. The renderer preserves it on the SVG symbol and [PDF downloads](pdf.md). Sectors can inherit text color. Aliases reuse another symbol through `icon`. [Label rendering](../../src/catalog/labels.js) emits each used symbol once.

## Sections

The [module map](../../src/structure/resume.json) determines the section kind, order and anchor. The [section catalog](../../src/catalog/sections.json) owns titles in both languages and the matching icons. Use [typed highlights](../../src/catalog/highlights.json), [work modes](../../src/catalog/work-modes.json), [languages](../../src/catalog/languages.json) and [levels](../../src/catalog/language-levels.json).

## Technology groups

Use [registered groups](../../src/catalog/technology-groups.json). Each technology lists its allowed sidebar groups. Aliases help match evidence. Only canonical IDs are valid. Each experience can reference any catalog technology.

## Competencies

Use [registered abilities](../../src/catalog/competencies.json) by group. Add missing concepts with labels in both languages and review their icons before use. Keep vendor names in the technology catalog.


## Company marks

[Companies](../../src/catalog/companies.json) map curated company names to local artwork in [companies](../../src/catalog/companies/). Each entry records its source and any relevant provenance. Keep SVG artwork when available and preserve official raster assets when a vector source is unavailable. Brand assets remain the property of their respective owners.

[Resolution](../../src/renderer/shared/companies.js) uses exact aliases after trimming, collapsing whitespace and ignoring case. No fuzzy matching or network requests run during generation. Add an alias only after verifying that it identifies the same organization. A project mark, such as Junno, does not identify its client organization.

An explicit entry logo takes precedence over the catalog. Match employers and [education providers](content.md#education) by organization name, never by qualification or project title. Work entries may fall back to initials. Education stays text-only without a match. The organization label and dates remain authored facts. Rendering a current brand symbol does not rename a historical employer.

To add a company, review the source artwork, record its public source URL, add unique aliases and run the [catalog tests](../../src/renderer/shared/companies.test.js). Use neutral sample profiles for evidence. Keep custom profile images until their explicit references have been migrated.
