---
name: cv-review
description: Audit a CV for accuracy, missing context, clarity, privacy and presentation. Use for feedback on a person's CV, not code review.
---

Read the [profile](../../../docs/architecture/sources.md) and any authorized evidence. For a review request, report findings before edits.

- Independently [reconstruct the brief](../cv-compose/references/editorial.md#establish-the-brief) from the request and [matching local preferences](../../rules/data.md#local-preferences). Compare required entries by name and order, even when counts match. Check attribution, destination URLs and page placement. Flag unexplained losses and conflicts before suggesting cuts.
- Check identity, role, dates and links against evidence. An overlap can represent client work. Flag uncertainty instead of guessing.
- Distinguish responsibilities from results. Suggest concise rewrites in the CV language using only supported facts. Avoid arbitrary scores.
- Check for unintended public contact details, private notes and example content. Keep sensitive values out of the report.
- Validate the selected source. For local compositions, run `npm run cv:validate` and report a stale or missing composition without rebuilding it. Keep existing previews and downloads unchanged during review.
- Apply the [editorial guidelines](../cv-compose/references/editorial.md) to the human CV. Distinguish intentional selection from omissions that weaken the target role. Preserve the complete biography. Explain exceptions in context.
- When a preview is available, check the first visible experience, [summary and entry line counts](../cv-compose/references/line-budgets.md#check-the-result), badge wrapping and section balance. Identify what crowds out stronger evidence. Compare mobile and A4 using [cv-appearance](../cv-appearance/SKILL.md) and check available downloads with the [PDF inspection checklist](../cv-pdf/SKILL.md#inspect-an-existing-pdf). Label text-only findings when the layout is unverified.

Return the most important issues first, each with a section, reason and concrete fix. Separate factual questions from optional improvements. Use [cv-profile](../cv-profile/SKILL.md) for authorized factual edits. Use [cv-compose](../cv-compose/SKILL.md) to refresh the presentation.
