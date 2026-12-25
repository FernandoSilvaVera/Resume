# Releases

```mermaid
flowchart LR
  A[Clean checkout] --> B[Verify]
  B --> C[Generate PDFs]
  C --> D[Check site]
  D --> E[Publish static files]
  E --> F[Verify downloads]
```

## Local release

1. Use a clean checkout of the reviewed commit. Install development tools with `npm ci` and `npx playwright install chromium`. Alternatively set `CHROME_PATH`. For activity hints, install PyMuPDF in a Python virtual environment.
2. Run `npm run verify` and `npm run test:pdf`. Rebuild preview CSS with `npm run styles` and check the source diff.
3. Run `npm run pdf:site`. Confirm every design and palette has an A4 PDF, links resolve and the activity count matches the profile. A fresh `npm run build:site` alone offers native printing until all downloads exist.
4. Publish only the validated contents of `site/` for the reference. For other users publish `public/`. Preserve unrelated server files. Check the live preview, links and downloads. Keep the previous release for rollback.

Generated design PDFs stay out of version control. The historical role-specific downloads have separate sources and stay bundled.

## GitHub Actions

[Workflow template](verify.yml) mirrors the local checks. It is inactive under `docs/`. Activation requires a reviewed change placing it under `.github/workflows/` using an account allowed to write workflows. Only a trusted push to master or a manual run on master builds a release artifact. Publishing to the live host is a separate step.
