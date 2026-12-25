# Reference releases

```mermaid
flowchart LR
  A[Reviewed commit] --> B[CI checks]
  B --> C[Generate and inspect PDFs]
  C --> D[Validated site]
  D --> E[Publish]
  E --> F[Verify downloads]
```

Use a clean checkout for each profile. An explicit local profile is required. For [MyResume](https://github.com/FernandoSilvaVera/MyResume), have the agent [verify both checkouts](../../.agents/skills/cv-connect/references/checkout.md) side by side, [prepare the verified inputs](../../.agents/skills/cv-compose/SKILL.md) in this checkout and run `RESUME_LOCAL_PATH=../MyResume npm run ci:release`. Check the [profile images](../architecture/content.md#images) and use a fresh output directory. When switching profiles, move the previous `site/` to a backup. The ignored `.site-source` marker prevents mixing releases.

1. Start from a clean checkout and install the [CI prerequisites](../ci/README.md). Use `npm run ci` to verify the commit.
2. Run `npm run ci:release`. It regenerates design PDFs and checks the output. Use `npm run check:site` to inspect it again without rebuilding. A fresh `npm run build:site` alone offers native print until every download is present.
3. Publish only verified files from `site/`. Preserve unrelated server files. A personal CV uses `public/`. Keep the previous release available for rollback.
4. Check the live preview, mobile layout and download links. If a check fails, restore the previous release and record the failing URL and commit.

The engine generates all pages and downloads. Keep them out of the profile repository. When migrating a deployment, remove retired files explicitly after checking their consumers and keeping a rollback copy.

[CI architecture](../ci/README.md) describes the release artifact and activation status.

## Apache discovery

For a dedicated Apache 2.4 site at the domain root, enable [public downloads](../architecture/content.md#public-biography-downloads) and set `apacheDiscovery: true` in the local source record. Owner builds include managed `.htaccess` rules. Check mod_headers, mod_rewrite and AllowOverride FileInfo first. Preserve any existing server configuration. Test on loopback before deployment.

A single `Accept: text/markdown` on the homepage selects Markdown. Other values keep HTML. Check `Vary: Accept` and the discovery Link header on HTML and generated PDF responses. Remove managed rules and public files from the host on opt-out.
