# Local editor

[Connect a local profile](sources.md) and run `npm run editor`. Open the loopback address printed by Node. Use the [setup guide](../development/setup.md) for files and publishing.

![Editing a fictional CV](editor.png)

```mermaid
flowchart LR
  A[Local CV] --> B[Editor]
  B --> C[Validate draft]
  C --> D[Preview]
  C -->|Explicit save| E[Check for changes]
  E --> F[Backup and replace CV]
  F --> G[Static build]
```

- [Forms](../../src/web/editor/) use the same schema and catalogs as the CLI. Drafts stay in memory. The gallery reads the saved profile.
- [Local routes](../../tools/editor.js) require the loopback host. Draft and save requests require the matching origin and a custom header. Profile assets stay inside the local directory.
- **Save CV** compares the current file with the loaded version. A conflict stops the save. Copy your unsaved edits before reloading. The previous version stays next to the source as `CV.backup.md`.
- Only publish `public/`. The editor is part of the [starter](export.md). Its handlers and source data stay outside generated sites. Run `npm run pdf` after saving to refresh downloads.

[Browser test](../../tests/browser/editor.test.js) · [Profile rules](profiles.md)
