---
name: cv-profile
description: Update confirmed facts, work history, projects, images, skills or contributions in an existing CV.md. Use cv-create for an initial import.
---

Identify the [selected profile](../../../docs/architecture/sources.md) and read its local instructions. For an edit, verify the local document belongs to the intended person. For a requested repository update follow [checkout and update](../cv-connect/references/checkout.md). Keep demos read-only.

Edit the smallest relevant part of [CV.md](../../../docs/architecture/markdown.md) directly. Preserve the language, anchors, unrequested entries, dates and links. Match [catalog keys](../../../docs/architecture/catalog.md). Use confirmed daily counts only. Sunday starts the calendar and levels match the counts.

Run `npm run cv:validate` and `npm run build` with the same source. Check the diff, changed links and page breaks. Keep backups private. Static downloads need [regeneration](../cv-pdf/SKILL.md) after changes.
