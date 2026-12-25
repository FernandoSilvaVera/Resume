---
name: cv-review
description: Audit a CV for accuracy, missing context, clarity, privacy and presentation. Use for feedback on a person's CV, not code review.
---

Read the [profile](../../../docs/architecture/sources.md) and any authorized evidence. For a review request, report findings before edits.

- Check identity, role, dates and links against evidence. An overlap can represent client work. Flag uncertainty instead of guessing.
- Distinguish responsibilities from results. Suggest concise rewrites in the CV language using only supported facts. Avoid arbitrary scores.
- Check for unintended public contact details, private notes and example content. Keep sensitive values out of the report.
- Validate the selected source. Inspect the output for missing entries, clipped text, orphan headings and PDF page breaks when available.

Return the most important issues first, each with a section, reason and concrete fix. Separate factual questions from optional improvements. Follow the biography’s own instructions for factual edits. Use [cv-compose](../cv-compose/SKILL.md) to refresh the presentation.
