---
name: cv-sync
description: Check a connected biography for updates and refresh the requested website or PDFs while preserving approved preferences. Use cv-profile to edit facts.
---

Read the [source settings](../../../docs/architecture/sources.md) and [data rules](../../rules/data.md). Confirm the person, effective local path and saved origin. Use [cv-connect](../cv-connect/SKILL.md) if there is no connection. Keep a check-only request read-only.

1. Establish the baseline from the last verified [source record](../../../docs/architecture/content.md), current CV.md and images. Confirm the previous presentation belongs to this person. Keep a private copy of the previous inputs and outputs for rollback before rebuilding.
2. For Git, verify the remote and [selected ref](../cv-connect/references/checkout.md). Compare the resolved head with the saved revision. Keep a pinned tag or commit fixed. Flag a moved tag. Only fast-forward a clean branch tracking the intended source. For local work, divergence or a different checkout, keep the original untouched and inspect the remote in isolation. Never reset, stash or push to force an update. For a folder, inspect the current files directly.
3. Review changes in facts, links, dates, consent and assets. Check referenced images and the favicon even when CV.md is unchanged. Markdown digests do not cover images. If the baseline is uncertain, review the whole source. Report ambiguous conflicts before replacing any outputs. For a check alone report differences and stop.
4. For a requested refresh, [compose](../cv-compose/SKILL.md) against the verified source. Keep matching preferences, design, palette and confirmed highlights. Recheck removals. Regenerate requested [downloads](../cv-pdf/SKILL.md) last. Verify the [preview and PDFs](../cv-review/SKILL.md) before reporting success. On failure keep the last verified version available and label it as previous.
5. Report the source revision, changes, omissions and preview location. A sync never grants permission to publish new details. For an authorized release follow [cv-publish](../cv-publish/SKILL.md).
