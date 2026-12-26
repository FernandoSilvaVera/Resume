# Design system

```mermaid
flowchart LR
  A[Templates] --> C[Library]
  B[Palettes] --> C
  C --> D[Profile schema]
  C --> E[Web and PDF]
  F[Shared components] --> E
```

| Source | Responsibility |
| --- | --- |
| [Tokens](../../src/design-system/tokens/) | A4 geometry, spacing and type scale |
| [Components](../../src/design-system/components/) | Shared typography, sidebar, content and responsive rules |
| [Templates](../../src/design-system/templates/) | One folder per layout |
| [Palettes](../../src/design-system/palettes/) | One stylesheet per color |
| [Print](../../src/design-system/print/) | Paper size and page boundaries |
| [Preview](tailwind.md) | Tailwind controls |
| [Icons](../architecture/catalog.md) | Authored letterforms, sector and interface symbols |

Use the [settings guide](settings.md) to adjust fonts, text sizes and spacing globally or for one template.

## Extend the library

1. Copy a [template folder](../../src/design-system/templates/technical/). Give `template.json` a unique lowercase `id`, translated titles and a default color. Edit `layout.css` for structure and `settings.css` for design overrides.
2. For a new color, copy a [palette](../../src/design-system/palettes/blue.css). Change the JSON header and the variables under `:root`. The build scopes these variables to the ID.
3. Run `npm run build`. [Discovery](../../src/design-system/library.js) updates the browser options, profile validation and PDF matrix. No manual registration is needed.
4. Check both locales and print a multi-page profile. Keep the existing IDs stable for bookmarks and downloads. Use `order` for sorting.

The [resolver](../../src/core/appearance.js) accepts `?design=tecnico&color=azul`. A color override is independent of the layout. Generated CSS keeps its public paths so font references work on local files and HTTP.

[View the gallery with fictional data](gallery.png)

## Template modules

The [library](../../src/design-system/library.js) loads optional `settings.css` first, then required `layout.css`. It appends the following optional files in cascade order. Add only the modules a design needs.

| Module | Scope |
| --- | --- |
| `content.css` | Main column and entry layout |
| `responsive.css` | Narrow containers |
| `continuation.css` | Later sheets and their narrow rules |
| `featured.css` | Adjustments for featured skills |

Keep reusable rules in the shared components. All modules ship in one versioned file per design.
