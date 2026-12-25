---
name: cv-publish
description: Prepare or publish a verified static CV to a specified destination and check the live result.
---

Identify the authorized destination, visibility and selected profile. Confirm the intended identity and public fields. Treat editing, creating a public repository and deploying as distinct actions. With preview-only scope, stop locally.

Compare the release with the [approved brief](../cv-compose/references/editorial.md#establish-the-brief) and the existing public version. Resolve missing required content, broken evidence links or unexpected page changes before deployment. Report remaining unverified items.

- Personal site. Generate [local output](../cv-pdf/SKILL.md) for the chosen profile. Inspect `public/` for unrelated files.
- Reference site. Use a clean workspace and a trusted local profile. Confirm the [checkout revision](../cv-connect/references/checkout.md). Inspect the [profile images](../../../docs/architecture/content.md#images), then follow [release checks](../../../docs/deployment/README.md). Verify the selected identity before publishing `site/`.

After generation, have [cv-review](../cv-review/SKILL.md) check the final artifacts, including any delivered PDFs. For a public biography follow the [discovery probes](../../../docs/architecture/agent-discovery.md#release-probes). Verify the complete approved revision and every public link without authentication. Deploy only verified generated files. Exclude private documents, settings and backups. Preserve unrelated files and a rollback path. Check live identity, links, layout and downloads. Report the URL, source revision and any checks still pending.
