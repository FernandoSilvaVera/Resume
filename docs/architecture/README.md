# Architecture

```mermaid
flowchart LR
  E[Local editor] --> P[Profile]
  P --> R[Renderer]
  C[Catalogs] --> R
  R --> H[Static HTML]
  A[Appearance registry] --> W[Browser]
  H --> W
  A --> D[PDF builder]
  W --> D
```

**Frontend.** The preview and CV share [one registry](../../src/core/appearance.js). Browser scripts paginate after fonts load. Layout and palette can change independently.

**Generation.** [The CLI](../../tools/build.js) reads local files. Node renders HTML. Chromium prints it. Python adds optional calendar annotations. The public site is static. The optional [editor](editor.md) runs only on loopback.

**Distribution.** The [exporter](../../src/export/starter.js) copies an explicit file list. Public reference profiles must never enter a starter.

[Frontend](frontend.md) · [Design system](../design-system/README.md)

## Modules

| Source | Owns |
| --- | --- |
| [Core](../../src/core/) | Shared URL and download resolution |
| [Catalog](../../src/catalog/) | Labels, aliases and SVG colors |
| [Renderer](../../src/renderer/) | Escaped HTML, sections and calendar |
| [Web](../../src/web/) | Browser behavior, layout measurement and preview |
| [Design system](../../src/design-system/) | Palettes, layouts, fonts and print rules |
| [PDF](../../src/pdf/) | Chrome printing and calendar annotations |
| [Export](../../src/export/) | Portable source manifest |

[Profile contract](profiles.md) · [Rendering](renderer.md) · [Catalogs](catalog.md) · [PDF](pdf.md) · [Export](export.md)

[Testing architecture](../testing/README.md) · [Continuous integration](../ci/README.md) · [Release process](../deployment/README.md)
