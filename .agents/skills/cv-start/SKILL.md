---
name: cv-start
description: Guide a first CV from an interview, an existing document or a biography repository through a verified local preview. Use the individual skills for isolated edits.
---

Work in Resume. Read the [data rules](../../rules/data.md). Identify the intended person, language, audience and requested outputs from the conversation. Ask only for missing essentials. Check [setup](../../../docs/development/setup.md) for the requested formats.

1. For an existing CV.md, folder or repository, go straight to [cv-connect](../cv-connect/SKILL.md). For an interview or import use [cv-create](../cv-create/SKILL.md) first, then connect that separate biography. Keep draft questions outside the CV.
2. Let the connection hand off to [cv-compose](../cv-compose/SKILL.md) once. Choose sections supported by the biography. Omit empty groups. Preserve the requested design and language. Stop at an earlier milestone if requested.
3. For a download, use [cv-pdf](../cv-pdf/SKILL.md) during composition. Serve the finished output with `npm run serve`. Running a regular build again clears downloads.
4. [Review](../cv-review/SKILL.md) the results. Return a working preview and requested files. Mention omitted facts and unresolved checks. Keep the biography private by default. Follow [cv-publish](../cv-publish/SKILL.md) only for an authorized destination.
