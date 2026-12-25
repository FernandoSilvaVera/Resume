# Test architecture

Choose the smallest suite that exercises the changed contract. Run each consumer if a change crosses layers. All suites use fictional data. The [workspace helper](../../tests/fixtures/workspace.cjs) creates a disposable source tree and removes it after each test.

```mermaid
flowchart LR
  U[Module tests] --> I[Integration]
  I --> B[Browser]
  I --> P[PDF]
  B --> G[Review evidence]
  P --> G
```

| Change | Test location | Local command |
| --- | --- | --- |
| Pure functions and rendering | `src/**/*.test.js` | `npm test` |
| Guides, links or build outputs | [Integration](../../tests/integration/) | `npm run test:integration` |
| Export allowlist | [Portable starter](../../tests/integration/starter.test.js) | `npm run test:starter` |
| UI, URLs, breakpoints or pagination | [Browser](../../tests/browser/) | `npm run test:browser` |
| Calendar geometry or downloads | [PDF](../../tests/pdf/) | `npm run test:pdf` |

## Dependencies

Node 22 runs unit and integration tests without an install. For browser and PDF checks run `npm ci` and `npx playwright install chromium` or set `CHROME_PATH` to a local Chrome executable. For PDF checks also install PyMuPDF in a Python virtual environment with `python3 -m pip install PyMuPDF`.

`npm run verify` combines unit, integration and browser checks. Run `npm run test:pdf` separately when print output is affected. For a single module, use a command such as `node --test src/renderer/profile.test.js`.

## Coverage boundaries

- **Integration** checks local Markdown links, repeated reference builds and an isolated starter. The starter test removes its source, reruns the bundled unit tests and fills the blank Markdown template.
- **Browser** exercises every registered design and palette at 320, 390 and 1240 px. It checks overflow, native print invocation, preview controls and entry order after print.
- **Editor** checks the portable app in Chrome. It covers invalid drafts, live preview, saved data, backup, conflicting edits and cross-origin rejection.
- **PDF** tests synthetic calendar geometry and opens every generated download from a long fictional profile. It checks A4 dimensions, blank pages, entry order, the project link and one-day annotation.
- **Visual review** covers typography, contrast, keyboard focus and clipping. Attach matching before and after captures to the PR. Historical screenshots are review evidence rather than executable assertions.

## Adding coverage

Keep fast tests beside the implementation. Name Node tests `*.test.js` and Python geometry tests `test_*.py`. Use an isolated workspace for filesystem effects. Start with a failing case and verify the fix against the same input. When adding a unit test or source to a portable module, check the [starter manifest](../../src/export/starter.js).

See [architecture](../architecture/README.md), [CI jobs](../ci/README.md) and [release checks](../deployment/README.md).
