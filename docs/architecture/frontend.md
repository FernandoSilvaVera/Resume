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
  Profile --> Render
  Render --> Content
  Render --> Sidebar
  Content --> Timeline
  Content --> Study[Sidebar education]
  Study --> Sidebar
  Timeline --> Template
  Sidebar --> Template
  Template --> Symbols --> HTML
```

[Render](../../src/renderer/render.js) validates the profile and fills the [page template](../../src/web/resume/profile.html). The CLI writes the results.

| Layer | Responsibility |
| --- | --- |
| [Layouts](../../src/renderer/layouts/) | Route sections, register unique anchors and order sidebar groups |
| [Components](../../src/renderer/components/) | Render individual blocks and reuse one timeline for jobs, clients, projects and main education |
| [Shared helpers](../../src/renderer/shared/) | Escape values and format links, icons, periods, groups and technology badges |
| [Styles](../design-system/README.md#template-modules) | Share component rules and layer design overrides in cascade order |

The [module layer](../../src/modules/presentation.js) applies the registered section order and education placement. Both views consume the same [qualification data](content.md#education) and keep the section anchor. Only employer names can be shortened.

## Browser

[Preview controls](../../src/web/preview/preview.js) use the same [registry](../../src/core/appearance.js) as the download builder. Keep query keys stable across languages. Scripts run over loopback and from disk.

The build adds content hashes to local script, stylesheet and PDF URLs. The browser catalog includes the layout and download hashes. File paths and design parameters stay stable.

The gallery uses `comparar.html?view=gallery`. Its non-interactive frames render the first A4 page at desktop width. Palette changes update every thumbnail. A card opens the full preview and preserves the selected IDs.

## Pagination

The first sheet supplies the column structure. Each main section in `data-content` has a heading and one `data-entries` list. Keep direct entries intact. The `data-sidebar` column repeats only `data-portrait`. When a second sheet already exists, sidebars separate featured skills from the remaining technology groups. Wide layouts can move sidebar details below short content.

[Pagination](../../src/web/resume/pagination.js) measures the A4 layout after fonts load. It keeps entries intact and reassembles sections before remeasuring for print. The narrow layout adapts the result. Test repeated pagination with and without a calendar.

[Design system](../design-system/README.md) · [Validation](../testing/README.md)

The Classic two-page layout tries larger sidebar typography in one-column and then two-column technology lists. It moves only complete category prefixes and retains at least one category on the second sheet. Each trial must fit horizontally and vertically. The smallest height difference wins within the first fitting mode. If neither mode fits, the original spacing and placement remain. Every pagination restores the original category order before measuring again. Other designs and page counts keep their existing layout.
