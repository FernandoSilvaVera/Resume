# Architecture

```mermaid
flowchart LR
  S[Agent skills] --> P[CV.md]
  E[Local editor] --> P
  P --> R[Renderer]
  C[Catalogs] --> R
  R --> H[Static HTML]
  A[Appearance registry] --> W[Browser]
  H --> W
  A --> D[PDF builder]
  W --> D
```

**Frontend.** The preview and CV share [one registry](../../src/core/appearance.js). Browser scripts paginate after fonts load. Layout and palette can change independently.

[Agent guidelines](../../AGENTS.md) cover content decisions. [The CLI](../../tools/build.js) validates and renders the selected source. Node renders HTML. Chromium prints it. Python adds optional calendar annotations. The public site is static. The optional [editor](editor.md) runs only on loopback.

**Distribution.** The [exporter](../../src/export/starter.js) copies an explicit file list. Public reference profiles must never enter a starter.

[Frontend](frontend.md) · [Design system](../design-system/README.md)

## Choose the smallest change

```mermaid
flowchart TD
  A[Requested outcome] --> B{Existing capability}
  B -->|Yes| C[Reuse it]
  B -->|No| D{Contextual judgment}
  D -->|Yes| E{Recurring task}
  E -->|Yes| F[Skill]
  E -->|No| G[Direct agent action]
  D -->|No| H{Repeatable technical operation}
  H -->|Yes| I[Code and tests]
  H -->|No| J[Rule or documentation]
```

Apply the [product model](../../.agents/rules/product.md) first. A parallel management path is out of scope regardless of implementation.

## Modules

| Source | Owns |
| --- | --- |
| [Sources](../../src/sources/) | Resolve a local document or read-only GitHub snapshot |
| [Markdown](../../src/markdown/) | Parse and serialize CV.md |
| [Core](../../src/core/) | Validation, appearance and download resolution |
| [Catalog](../../src/catalog/) | Labels, aliases and SVG colors |
| [Renderer](../../src/renderer/) | Escaped HTML, sections and calendar |
| [Web](../../src/web/) | Browser behavior, layout measurement and preview |
| [Design system](../../src/design-system/) | Palettes, layouts, fonts and print rules |
| [PDF](../../src/pdf/) | Chrome printing and calendar annotations |
| [Export](../../src/export/) | Portable source manifest |

[Profile contract](profiles.md) · [Rendering](renderer.md) · [Catalogs](catalog.md) · [PDF](pdf.md) · [Export](export.md)

[Testing architecture](../testing/README.md) · [Continuous integration](../ci/README.md) · [Release process](../deployment/README.md)
