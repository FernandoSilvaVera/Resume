# Checks by impact

| Change | Check |
| --- | --- |
| Guidance | Resolve links and check referenced commands |
| Profile | `node --test scripts/profile.test.js` |
| Catalogs | `node --test scripts/build-technologies.test.js` |
| Layout or palette | `node --test scripts/appearance.test.js` and Chrome |
| Export | `node .agents/skills/cv-starter/scripts/check.cjs` |
| Cross-module | `npm test` and affected integration checks |

Use a fictional profile. In Chrome check affected widths, keyboard navigation, anchor targets and the preview. For shared layout changes include 320, 390 and 1240 px. Compare article order before and after printing with a multi-page fixture.

Use `npm run pdf` for local downloads and `npm run serve` to inspect them. Check A4 size, blank pages, links and calendar hints. Record browser print and generated PDF checks separately.
