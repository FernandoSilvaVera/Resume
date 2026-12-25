# Frontend

```mermaid
flowchart LR
  URL --> Registry
  Registry --> Preview
  Registry --> CV
  Preview --> Frame[CV iframe]
  CV --> Pagination --> Print
```

## Rendering

```mermaid
flowchart LR
  CLI[Read profile] --> R[Escape values]
  R --> H[Render sections]
  H --> S[Resolve SVG symbols]
  S --> CV[CV HTML]
  R --> Preview[Preview HTML]
```

[Render](../../src/renderer/render.js) takes a profile, image resolver, optional activity and download name. The same section builder handles jobs, freelance work and personal projects. Keep IDs unique across sections and entries. The CLI writes files after rendering.

## Browser

[Preview controls](../../src/web/preview/preview.js) use the same [registry](../../src/core/appearance.js) as the download builder. Keep query keys stable across languages. Scripts run over loopback and from disk.

The build adds content hashes to local script, stylesheet and PDF URLs. The browser catalog includes the layout and download hashes. File paths and design parameters stay stable.

The gallery uses `comparar.html?view=gallery`. Its non-interactive frames render the first A4 page at desktop width. Palette changes update every thumbnail. A card opens the full preview and preserves the selected IDs.

[Pagination](../../src/web/resume/pagination.js) measures the A4 layout after fonts load. It keeps entries intact and reassembles sections before remeasuring for print. The narrow layout adapts the result. Test repeated pagination with and without a calendar.

[Design system](../design-system/README.md) · [Validation](../testing/README.md)
