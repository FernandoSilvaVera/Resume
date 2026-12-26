# Template settings

Use CSS variables in Resume. A profile selects a design and palette. The agent edits sizes in the design system. The biography stays independent.

```mermaid
flowchart TD
  A[Shared tokens] --> C[Computed styles]
  B[Selected template settings] --> C
  P[Palette] --> C
  C --> D[A4 measurement]
  D --> E[Web pages]
  D --> F[PDF pages]
  E --> G[Narrow screen adjustments]
```

## Where to edit

Use [shared defaults](../../src/design-system/tokens/tokens.css) for a change across designs. Edit one template for a local exception. Each settings file ships inside its existing design stylesheet.

| URL design | Settings |
| --- | --- |
| actual | [Classic](../../src/design-system/templates/classic/settings.css) |
| compacto | [Compact](../../src/design-system/templates/compact/settings.css) |
| editorial | [Editorial](../../src/design-system/templates/editorial/settings.css) |
| tecnico | [Technical](../../src/design-system/templates/technical/settings.css) |
| panoramico | [Panoramic](../../src/design-system/templates/panoramic/settings.css) |

| Target | Variables |
| --- | --- |
| Text and headings | `--font-body`, `--font-heading`, `--text`, `--body-leading` |
| Identity | `--name-size`, `--name-weight`, `--name-tracking`, `--role-size`, `--summary-size`, `--summary-leading` |
| Sections | `--section-size`, `--section-weight`, `--section-gap` |
| Experience | `--entry-title-size`, `--description-size`, `--entry-leading`, `--entry-space` |
| Metadata | `--company-size`, `--project-size`, `--sector-size`, `--date-size`, `--badge-size` |
| Sidebar | `--sidebar-width`, `--contact-size`, `--caption-size`, `--award-size`, `--skill-size` |
| Portrait | `--photo-size`, `--photo-top`, `--photo-gap`. Featured sidebars use `--featured-photo-size` and `--featured-photo-top` on every A4 sheet. |

## Change one design

Edit the existing block for the intended scope. Use CSS pixels for sizes, unitless leading and em tracking. Entry space applies on both sides of the divider. Project titles follow company size unless overridden. Descriptions inherit the entry line height unless the design sets `--description-leading`.

```css
:root {
  --font-heading: Georgia, serif;
  --name-size: 40px;
  --section-size: 20px;
}

@container cv (max-width: 830px) {
  .sheet {
    --name-size: clamp(20px, 6vw, 30px);
  }
}
```

- Root values apply to the selected template. A closer declaration on a sheet takes priority. Check featured skills and later sheets for specific overrides.
- Use the named `cv` container for narrow screens. It is disabled while measuring A4 pages and during print. Classic uses a width query for its paper spacing.
- Keep grids, positioning, special artwork and one-off details in the component or layout module. Keep palettes separate. Preserve local font files and licenses. Check font fallback before adjusting text.
- Test the [gallery](../development/setup.md) at desktop and mobile widths. Compare page breaks, visible lines and badges in the [generated PDF](../../.agents/skills/cv-pdf/SKILL.md). Run the [affected checks](../testing/README.md).
