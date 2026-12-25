# Renderer

```mermaid
flowchart LR
  CLI[Read profile] --> R[Escape values]
  R --> H[Render sections]
  H --> S[Resolve SVG symbols]
  S --> CV[CV HTML]
  R --> Preview[Preview HTML]
```

[Render](../../src/renderer/render.js) takes a profile, image resolver, optional activity and download name. The same section builder handles jobs, freelance work and personal projects. Keep IDs unique across sections and entries. The CLI writes files after rendering.
