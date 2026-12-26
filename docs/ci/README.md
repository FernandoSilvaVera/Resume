# Continuous integration

[Workflow template](verify.yml) · [Test architecture](../testing/README.md) · [Releases](../deployment/README.md)

The commands run locally. GitHub Actions is inactive while the workflow lives in this directory.

```mermaid
flowchart TD
  A[PR or push] --> B[Fast checks]
  B -->|Code| C[Browser]
  B -->|Code| D[PDF]
  B -->|Markdown PR| E[Ready]
  C --> E
  D --> E
  E -->|Trusted master| F[Build and check site]
  F --> G[Release artifact]
```

## Jobs

| Job | Scope | Command |
| --- | --- | --- |
| `fast` | Markdown-only PR | `npm run test:integration` |
| `fast` | All other runs | `npm run ci:fast` for unit, integration and CSS freshness |
| `test / browser` | After full fast checks | `npm run test:browser` |
| `test / pdf` | Parallel to browser | `npm run test:pdf` |
| `ready` | Every run | Require successful fast checks and both suites, except the expected Markdown skip |
| `package` | Push or manual run on `master` after success | `npm run ci:release` and upload `site/` for seven days |

Both suites report independently. A newer PR commit cancels its predecessor. If Git cannot confirm the Markdown-only scope, the full checks run. Jobs have read-only repository access. Pull requests cannot publish artifacts or deploy. The package job explicitly selects `tests/fixtures/CV.md` on a clean runner. It never uploads local profiles or raw test workspaces.

## Reproduce locally

Use Node 22 and a Python 3.12 virtual environment. Install with `npm ci --ignore-scripts`, `npx playwright install chromium` and `python3 -m pip install -r tools/ci/requirements.txt`. Install Poppler for PDF checks and releases (`sudo apt-get install poppler-utils` on Ubuntu). Set `CHROME_PATH` instead of installing Chromium if Chrome is available.

- `npm run ci` runs the same code checks sequentially. Start with the failed job's command to diagnose a failure.
- If the CSS check fails, run `npm run styles` and inspect the diff.
- In a clean checkout without local data, `cp -R tests/fixtures/presentation .generated` stages the fictional composition. Then `RESUME_LOCAL_PATH=tests/fixtures npm run ci:release` writes the reference site and checks local resource links, PDF paths, page size, empty pages and calendar field counts. Use a clean checkout. It never publishes to a server.

## Activate on GitHub

1. Use a GitHub connection with workflow write permission. Move [verify.yml](verify.yml) to `.github/workflows/verify.yml` in a PR. Update the status and links in this guide.
2. Run `actionlint .github/workflows/verify.yml`. Confirm a code PR executes both suites and a Markdown-only PR reports the expected skip.
3. After the first successful hosted run, `ready` is the candidate for branch protection. Keep review and independent validation separate. Verify the commit-specific package on `master` before [deployment](../deployment/README.md).

Pin actions by commit SHA with the release tag beside it. Update both together. Keep version changes in a reviewed PR.
