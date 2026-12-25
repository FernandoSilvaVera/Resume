# Tailwind 4

[Preview CSS](../../src/design-system/preview.css) scans only the [preview template](../../src/web/preview/comparar.html). Keep class names literal. Map runtime palette variables with `@theme inline`. Use the on-surface color for buttons. Paper can be off-white.

The preview loads its own stylesheet without Preflight. The iframe owns CV typography and A4 geometry. Run `npm ci` then `npm run styles` after changing utility classes or preview CSS. Commit `preview.min.css` with the sources so regular CV builds stay dependency-free.
