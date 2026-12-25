# Design system

```mermaid
flowchart LR
  Tokens --> Layout
  Palette --> Layout
  Layout --> Print
  Palette --> Preview
  Tailwind --> Preview
```

| Source | Responsibility |
| --- | --- |
| [Tokens](../../src/design-system/tokens.css) | A4 geometry, spacing and type scale |
| [Colors](../../src/design-system/colors.css) | Semantic colors and calendar levels |
| [Profile](../../src/design-system/profile.css) | Shared components, typography and responsive layout |
| [Designs](../../src/design-system/designs/) | Layout overrides |
| [Print](../../src/design-system/print.css) | Paper size, page boundaries and hidden controls |
| [Preview](tailwind.md) | Compiled Tailwind controls |
| [Icons](../architecture/catalog.md) | Brand artwork and sector symbols |

Define each new palette in the [registry](../../src/core/appearance.js), colors stylesheet and editor schema. Keep stable URL keys. For a layout, add its stylesheet under designs, the registry entry and the schema key. Check both locales and the default PDF fallback.
