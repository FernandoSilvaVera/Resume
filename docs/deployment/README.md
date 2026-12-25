# Reference releases

```mermaid
flowchart LR
  A[Reviewed commit] --> B[CI checks]
  B --> C[Generate and inspect PDFs]
  C --> D[Validated site]
  D --> E[Publish]
  E --> F[Verify downloads]
```

Use a clean checkout for each profile. An explicit local profile is required. For [MyResume](https://github.com/FernandoSilvaVera/MyResume), have the agent [verify both checkouts](../../.agents/skills/cv-create/references/checkout.md) side by side and run `RESUME_LOCAL_PATH=../MyResume npm run ci:release`. Review the entire `static/` folder and `versions.html` before publishing. When switching profiles, move the previous `site/` to a backup. The ignored `.site-source` marker prevents mixing releases.

1. Start from a clean checkout and install the [CI prerequisites](../ci/README.md). Use `npm run ci` to verify the commit.
2. Run `npm run ci:release`. It regenerates design PDFs and checks the output. Use `npm run check:site` to inspect it again without rebuilding. A fresh `npm run build:site` alone offers native print until every download is present.
3. Publish only verified files from `site/`. Preserve unrelated server files. A personal CV uses `public/`. Keep the previous release available for rollback.
4. Check the live preview, mobile layout and download links. If a check fails, restore the previous release and record the failing URL and commit.

## Optional editions page

A trusted profile can supply `versions.html`. Use `<a {{primaryLink}}>View CV</a>` and put the label in the profile language. Replace the old `{{primaryDownload}}` marker with this complete anchor. The engine supplies `href="../"` until all downloads exist, then links to the current PDF with the `download` attribute. Use plain relative filenames for archived PDFs so their cache keys follow the files.

Generated design PDFs stay out of version control. The historical role-specific downloads have separate sources and stay bundled. [CI architecture](../ci/README.md) describes the release artifact and activation status.
