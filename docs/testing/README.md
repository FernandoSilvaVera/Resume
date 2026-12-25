# Checks by impact

| Change | Check |
| --- | --- |
| Guidance | Resolve links and check referenced commands |
| Profile | `node --test src/renderer/profile.test.js` |
| Catalogs | `node --test src/catalog/labels.test.js` |
| Layout or palette | `node --test src/core/appearance.test.js` and Chrome |
| Export | `node .agents/skills/cv-starter/scripts/check.cjs` |
| Cross-module | `npm test` and affected integration checks |

Use a fictional profile. In Chrome check affected widths, keyboard navigation, anchor targets and the preview. For shared layout changes include 320, 390 and 1240 px. Compare article order before and after printing with a multi-page fixture.

Use `npm run pdf` for local downloads and `npm run serve` to inspect them. Check A4 size, blank pages, links and calendar hints. Record browser print and generated PDF checks separately.

## Local verification

Install development dependencies with `npm ci` and Chromium with `npx playwright install chromium` or set `CHROME_PATH`. Run `npm run verify` for changes spanning multiple modules. Use `npm run test:integration` for links, repeated site builds and isolated export, or `npm run test:browser` for the preview and print order. Browser checks use a disposable profile on an ephemeral loopback port.

For calendar geometry, run `python3 tests/calendar.py` with PyMuPDF installed. It exercises short grids, a full year and missing cells.
