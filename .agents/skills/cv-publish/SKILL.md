---
name: cv-publish
description: Prepare or publish a verified static CV to a specified destination and check the live result.
---

Identify the authorized destination, visibility and selected profile. Confirm the intended identity and public fields. Treat editing, creating a public repository and deploying as distinct actions. With preview-only scope, stop locally.

- Personal site. Generate [local output](../cv-pdf/SKILL.md) for the chosen profile. Inspect `public/` for unrelated files.
- Reference site. Use a clean workspace and a trusted local profile. Confirm the [checkout revision](../cv-connect/references/checkout.md). Inspect the [profile images](../../../docs/architecture/content.md#images), then follow [release checks](../../../docs/deployment/README.md). Verify the selected identity before publishing `site/`.

For a [public biography](../../../docs/architecture/content.md#public-markdown-link), verify both the HTML and PDF link without authentication. Publish only the verified generated files. Exclude source documents, environment settings and backups. Preserve unrelated files and a rollback path. Check live identity, links, layout and downloads. Report the URL, source revision and any checks still pending.
