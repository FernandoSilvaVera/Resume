---
name: cv-create
description: Create a first CV, import a document or connect an existing Markdown profile to Resume. Use cv-profile for edits to a connected CV.
---

## Identify the source

Read [source selection](../../../docs/architecture/sources.md). Verify the intended owner and local path first. Keep secrets out of chat and Git.

- First CV. Copy [the blank template](assets/template/) including `.gitignore` into a **new** sibling folder. Preserve existing folders. Start with the owner's facts. Never clone the public example as a starting profile.
- Existing folder. Use its CV.md in place. A local profile needs no Git repository.
- Repository. Follow [checkout and update](../cv-connect/references/checkout.md) for a requested URL, branch or revision. Use the example URL only for an explicit demo or when managing that owner's profile.

Set `RESUME_LOCAL_PATH` in Resume's ignored `.env`. Keep unrelated settings. Replace or clear sample repository hints when connecting another person. If a different CV is already selected, use `--profile` for a temporary preview unless asked to switch. Confirm the effective source before editing.

## Fill and verify

1. Use [import](references/import.md) for supplied material and [interview](references/interview.md) for gaps. Skip completed steps. Follow the [Markdown format](../../../docs/architecture/markdown.md) and [catalogs](../../../docs/architecture/catalog.md).
2. Edit CV.md directly. Localize visible headings and remove unused sections. Use approved [profile images](../../../docs/architecture/markdown.md#images). Never use example facts.
3. Validate and build the same profile. Inspect the local result, including identity, sections and links. Report missing evidence separately. Offer [design comparison](../cv-appearance/SKILL.md) or [PDF](../cv-pdf/SKILL.md) when relevant. Stop at local delivery unless publication is requested.
