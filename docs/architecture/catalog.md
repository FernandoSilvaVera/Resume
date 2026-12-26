# Catalogs

[Technologies](../../src/catalog/technologies.json) · [Sectors](../../src/catalog/sectors.json) · [Interface icons](../../src/catalog/icons.json)

Use a stable key, label and SVG path. Set `size` for nonstandard view boxes. Technology symbols use authored letterforms and a shared green badge, with a hex color for each layer. Sectors inherit text color. Letters are SVG paths, never selectable text. Aliases can reuse another symbol through `icon`. [Label rendering](../../src/catalog/labels.js) emits each used symbol once.

## Sections

The [module map](../../src/structure/resume.json) determines the section kind, order and anchor. The [section catalog](../../src/catalog/sections.json) owns titles in both languages and the matching icons. Use [typed highlights](../../src/catalog/highlights.json), [work modes](../../src/catalog/work-modes.json), [languages](../../src/catalog/languages.json) and [levels](../../src/catalog/language-levels.json).

## Technology groups

Use [registered groups](../../src/catalog/technology-groups.json). Each technology lists its allowed sidebar groups. Aliases help match evidence. Only canonical IDs are valid. Each experience can reference any catalog technology.

## Competencies

Use [registered abilities](../../src/catalog/competencies.json) by group. Add missing concepts with labels in both languages and review their icons before use. Keep vendor names in the technology catalog.


## Entry symbols

[Companies](../../src/catalog/companies.json) and [projects](../../src/catalog/projects.json) resolve exact names to authored [symbols](../../src/catalog/sigils.json). Matching trims and collapses whitespace and ignores case. Companies and projects have separate namespaces; a project title never identifies an employer. No fuzzy matching or network requests run during generation.

[Resolution](../../src/renderer/shared/sigils.js) uses a generic company or project icon for unknown names. Symbols accompany the full authored name without renaming it. Add aliases only for the same organization or project. Add artwork and tests in Resume, never in profile instructions.

All technology, sector and interface artwork is authored for Resume on a 24-unit grid. Letterform outlines use Inter SemiBold; retain the [Inter OFL notice](../../src/design-system/fonts/inter-OFL.txt). No icon library is required at build time or runtime. Classic uses an 18px optical size. SVG letters remain decorative in HTML and PDF; readable names remain ordinary text.

### Compatibility

Existing `logo` and `initials` fields remain accepted in experience and project input so stored compositions continue to validate, but no longer choose artwork or add selectable initials. New compositions omit them. Remove them when refreshing a stored composition; keep original biography images untouched. This compatibility remains while existing compositions use these fields. Identity photos and favicon handling are unchanged.
