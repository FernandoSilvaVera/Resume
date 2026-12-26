# Catalogs

[Technologies](../../src/catalog/technologies.json) · [Sectors](../../src/catalog/sectors.json) · [Interface icons](../../src/catalog/icons.json)

Use a stable key, label and SVG path. Set `size` for nonstandard view boxes. Technologies require a hex color for each layer. Include any required attribution and license URL in `credit`. The renderer preserves it on the SVG symbol and [PDF downloads](pdf.md). Sectors can inherit text color. Aliases reuse another symbol through `icon`. [Label rendering](../../src/catalog/labels.js) emits each used symbol once.

## Sections

The [module map](../../src/structure/resume.json) determines the section kind, order and anchor. The [section catalog](../../src/catalog/sections.json) owns titles in both languages and the matching icons. Use [typed highlights](../../src/catalog/highlights.json), [work modes](../../src/catalog/work-modes.json), [languages](../../src/catalog/languages.json) and [levels](../../src/catalog/language-levels.json).

## Technology groups

Use [registered groups](../../src/catalog/technology-groups.json). Each technology lists its allowed sidebar groups. Aliases help match evidence. Only canonical IDs are valid. Each experience can reference any catalog technology.

## Competencies

Use [registered abilities](../../src/catalog/competencies.json) by group. Add missing concepts with labels in both languages and review their icons before use. Keep vendor names in the technology catalog.
