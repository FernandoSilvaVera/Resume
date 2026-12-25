---
name: cv-create
description: Create a first CV, import a document or connect an existing Markdown profile to Resume. Use cv-profile for edits to a connected CV.
---

## Identify the source

Read [source selection](../../../docs/architecture/sources.md). Check the resolved folder and whether it already has a CV. Keep the public example, template and personal repositories separate. Do not print environment values or edit a read-only snapshot.

- Existing CV.md. Verify the owner and destination. Use the existing document. For a remote source, use a local checkout for edits.
- First CV. Copy [the template](../../../profiles/template/) including `.gitignore` to a **new** sibling folder. Leave existing paths intact. Use a local repository if requested. Creating or publishing a remote requires authorization.
- Portable starter. Use its existing `profiles/local/CV.md`. Never replace an edited profile with the template.

Connect the chosen folder with `RESUME_LOCAL_PATH` in Resume's ignored `.env`. Preserve other settings. If another CV is selected, use `--profile` for a temporary preview unless asked to switch. Confirm the effective source before writing.

## Fill and verify

1. Use [import](references/import.md) for supplied material and [interview](references/interview.md) for gaps. Skip completed steps. Follow the [Markdown format](../../../docs/architecture/markdown.md) and [catalogs](../../../docs/architecture/catalog.md).
2. Edit CV.md directly. Localize visible headings and remove unused sections. Keep images relative and approved for the intended audience. Never use example facts.
3. Validate and build the same profile. Inspect the local result, including identity, sections and links. Report missing evidence separately. Offer [design comparison](../cv-appearance/SKILL.md) or [PDF](../cv-pdf/SKILL.md) when relevant. Stop at local delivery unless publication is requested.
