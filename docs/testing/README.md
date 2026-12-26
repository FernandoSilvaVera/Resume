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
| UI, URLs, breakpoints or pagination | [Browser](../../tests/browser/) | `npm run test:browser` |
| Calendar geometry or downloads | [PDF](../../tests/pdf/) | `npm run test:pdf` |

## Dependencies

Node 22 runs unit and integration tests without an install. For browser and PDF checks run `npm ci` and `npx playwright install chromium` or set `CHROME_PATH` to a local Chrome executable. For PDF checks install [the Python and Poppler prerequisites](../ci/README.md#reproduce-locally).

`npm run ci` runs all suites, including style and PDF checks. For a single module, use a command such as `node --test src/renderer/profile.test.js`.

## Coverage boundaries

[First CV checks](onboarding.md) cover five independent agent journeys from fresh clones.

- **Integration** checks local Markdown links, source isolation, missing and stale compositions, and repeated reference builds.
- [Composition](../../tests/integration/composition.test.js) builds independent fictional biographies in sequence, checks profile isolation and verifies role guide references. The tests supply explicit presentations. Editorial judgment stays with the agent.
- **Browser** exercises every registered design and palette at 320, 390 and 1240 px. It checks that the preview serves only generated files, rejects write methods and handles overflow, native print invocation, preview controls and entry order after print. Check both education placements, sidebar date contrast and repeated pagination.
- **PDF** tests synthetic calendar geometry and opens every generated download from a long fictional profile. It checks the structure tree, two groups per article, profile and sidebar reading order, complete entries on each page, A4 dimensions, blank pages, entry order, a single school and study period, the project link and one-day annotation.
- **Reader compatibility** runs on fictional downloads and release PDFs. The [reader checks](../../tools/ci/pdf_readers.py) compare Poppler RAW and PDFMiner stream output to PyMuPDF per page. Missing or reordered content fails after Unicode and whitespace normalization. Fictional heading spacing is checked separately. Differences from default layout reconstruction produce warnings. Logs omit extracted text.
- **Visual review** covers typography, contrast, keyboard focus and clipping. Attach matching before and after captures to the PR. Historical screenshots are review evidence rather than executable assertions.

[Discovery checks](../../tests/integration/discovery.test.js) cover publication consent, stale copies, overlapping paths and managed Apache settings. Release checks compare the biography bytes, directory and PDF source with the selected inputs. Follow the [live probes](../architecture/agent-discovery.md#release-probes) for network behavior.

## Adding coverage

Keep fast tests beside the implementation. Name Node tests `*.test.js` and Python geometry tests `test_*.py`. Use an isolated workspace for filesystem effects. Start with a failing case and verify the fix against the same input.

See [architecture](../architecture/README.md), [CI jobs](../ci/README.md) and [release checks](../deployment/README.md).
