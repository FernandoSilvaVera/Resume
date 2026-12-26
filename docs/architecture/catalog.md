# Catalogs

[Technologies](../../src/catalog/technologies.json) · [Sectors](../../src/catalog/sectors.json) · [Interface icons](../../src/catalog/icons.json)

Use a stable key, label and SVG path. Set `size` for nonstandard view boxes. Technologies require a hex color for each layer. Include any required attribution and license URL in `credit`. The renderer preserves it on the SVG symbol and [PDF downloads](pdf.md). Sectors can inherit text color. Aliases reuse another symbol through `icon`. [Label rendering](../../src/catalog/labels.js) emits each used symbol once.

## Sections

Use a [section kind](../../src/catalog/sections.json) for a localized heading and optional icon. Keep the published anchor separate, for example `{ "id": "history", "kind": "experience", "items": [{ "title": "Engineer" }] }`. Explicit titles and icons override defaults. A custom section only needs an ID, title and items.

The sidebar shares the skills, education and languages labels. Keep [education](content.md#education) in the section list for either placement. Skills, languages and calendar data have dedicated inputs. A kind supplies defaults and preserves the chosen order.

## Technology groups

Choose a [group](../../src/catalog/technology-groups.json) for a localized label, e.g. `{ "group": "data", "tech": ["redis"] }`. A custom `label` works alone or overrides a group. See [featured skills](content.md#featured-skills) for ordering.

In the technology catalog, `aliases` are alternative names for the agent to check in context. The `groups` list suggests possible placements. Neither field adds a skill. Always put canonical IDs in `tech`. The `icon` field only controls symbol reuse.

## Competencies

Use `skills[].competencies` for abilities outside the technology catalog. Each entry has either a [catalog key](../../src/catalog/competencies.json) with a localized label or plain text in the CV language. An optional [icon](../../src/catalog/icons.json) overrides the default. Keep approved technologies in `tech` for their brand artwork. The same group can contain both lists.

```json
{
  "label": "Operations",
  "competencies": [
    { "key": "negotiation" },
    { "text": "Route planning", "icon": "location" },
    { "text": "Inventory control" }
  ]
}
```
