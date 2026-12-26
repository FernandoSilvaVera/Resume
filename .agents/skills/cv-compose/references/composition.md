# Compose a presentation

Use the [presentation contract](../../../../docs/architecture/content.md) for file formats and provenance. Start with the [keyword method](keywords.md). Keep your evidence notes private.

| Decision | Source | Local presentation |
| --- | --- | --- |
| Identity and focus | Confirmed name, actual experience, audience | Free text for name, role, specialty and summary |
| Work and projects | Employment, independent engagements and personal work | Stable section `id` and optional [kind](../../../../src/catalog/sections.json) or custom title |
| Industries | Stated business context | Supported [sector ID](../../../../src/catalog/sectors.json) or prose |
| Technologies | Explicit tool use or listed skills | [Technology IDs](../../../../src/catalog/technologies.json) scoped to the source |
| Professional skills | Confirmed abilities in any profession | [Competencies](../../../../docs/architecture/catalog.md#competencies) with a registered key or localized text and an optional icon |
| Skill headings | Evidence and reader priorities | [Group ID](../../../../src/catalog/technology-groups.json) or custom label |
| Icons | Meaning of the item | Optional [icon ID](../../../../src/catalog/icons.json) |

1. Keep source headings flexible. Choose the most useful [section defaults](../../../../docs/architecture/catalog.md#sections). Keep specific employers, freelance clients and projects distinct. Avoid repeating a project under multiple headings.
2. Select a few relevant groups for the available space. Mark a group `featured` only when it merits early placement. Preserve deliberate ordering within each set. Use concise localized labels for custom groups.
3. For each entry verify dates, role, links, actions, results and technology scope against its own evidence. Keep only authorized fields. Use the approved image path in `logo` for a project as well as an employer. A standalone project keeps its title and optional link without a company field. Check for stale names, images and links when switching profiles.
4. After rendering, compare the visible summary, entries, badges and language with the source. Report omitted details, uncertain matches and catalog gaps separately from the CV.

Example. A biography says “I built a reporting API in Go at Example Labs.” A backend focus could use `kind: experience` for an employment section if employment is confirmed, `group: languages` and `tech: ["go"]`. The API style remains unspecified.

## Education

Use one [education section](../../../../docs/architecture/content.md#education) for all qualifications. Keep awards separate. Preserve the school name, title and verified `start` and `end` dates at their original precision. Omit unknown dates.

| Evidence | Preferred placement |
| --- | --- |
| Extensive relevant work | `sidebar`, after skills and before languages |
| Limited experience | `main`, last in the section list |
| No work history | `main`, first after the profile |

Choose by relevance to the role. If qualifications need more room, use the main timeline. Check the order, school and dates in the web view and PDF. Each qualification should appear once.
