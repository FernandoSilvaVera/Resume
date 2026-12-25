# Architecture

```mermaid
flowchart LR
  P[Profile] --> R[Renderer]
  C[Catalogs] --> R
  R --> H[Static HTML]
  A[Appearance registry] --> W[Browser]
  H --> W
  A --> D[PDF builder]
  W --> D
```

**Frontend.** The preview and CV share [one registry](../../site/assets/js/appearance.js). Browser scripts paginate after fonts load. Layout and palette can change independently.

**Generation.** [The CLI](../../scripts/build-profile.js) reads local files. Node renders HTML. Chromium prints it. Python adds optional calendar annotations. The local server only serves files over loopback. There is no application API.

**Distribution.** The [exporter](../../scripts/export-starter.js) copies an explicit file list. Public reference profiles must never enter a starter.
