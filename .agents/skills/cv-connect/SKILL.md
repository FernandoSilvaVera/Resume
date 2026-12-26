---
name: cv-connect
description: Connect a local folder or Git URL to Resume and configure a verified source for a preview or future use.
---

1. Identify the requested person and source. For a saved connection read only the [three source settings](../../../docs/architecture/sources.md#configuration) as data. Never execute an environment file. An explicit new selection overrides previous hints. Resolve conflicting identities before switching.
2. For a URL, follow [checkout and update](references/checkout.md). For a local folder or CV.md, verify its location and owner. Confirm the biography, revision when available and approved image paths. If authorized to create missing material, use [cv-create](../cv-create/SKILL.md) separately.
3. For a one-off run set `RESUME_LOCAL_PATH` for every command in that session. For a requested persistent connection write the [local settings](../../../docs/architecture/sources.md#saving-a-connection) yourself. Check [path precedence](../../../docs/architecture/sources.md#selection-order) before generating anything.
4. For a connection alone report the verified location and revision. For a requested CV, use [cv-compose](../cv-compose/SKILL.md) to prepare a fresh presentation. Use a separate Resume checkout when switching people so previews, preferences and local inputs stay isolated. Keep private profiles local.
