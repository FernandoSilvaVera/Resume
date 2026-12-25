# Catalogs

[Technologies](../../src/catalog/technologies.json) · [Sectors](../../src/catalog/sectors.json) · [Interface icons](../../src/catalog/icons.json)

Use a stable key, label and SVG path. Set `size` for nonstandard view boxes. Technologies require a hex color for each layer. Sectors can inherit text color. Aliases reuse another symbol through `icon`. [Label rendering](../../src/catalog/labels.js) emits each used symbol once.

## Sections

Use a [section kind](../../src/catalog/sections.json) for a localized heading and optional icon. Keep the published anchor separate, for example `{ "id": "history", "kind": "experience", "items": [{ "title": "Engineer" }] }`. Explicit titles and icons override defaults. A custom section only needs an ID, title and items.

The sidebar shares the skills, education and languages labels. Keep dedicated profile fields and calendar data in their [existing slots](content.md). A kind never creates content or changes section order.
