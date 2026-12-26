# Presentation contract

The agent reads a biography in any Markdown style and prepares a local `.generated/` directory in Resume. Keep these files out of commits and public outputs.

```mermaid
flowchart TD
  A[Biography and approved images] --> B[Agent]
  B --> C[Presentation and source record]
  C --> D[Validate and render]
```

- `profile.json` contains the [presentation fields](../../src/core/profile.schema.json). Name and role are required. The [runtime schema](../../src/core/profile.js) adds current catalog and appearance keys.
- `source.json` records `markdownSha256` and `profileSha256` as lowercase SHA-256 digests of the exact CV.md and profile.json bytes. For Git sources use a credential-free remote URL for `repository` and the full commit ID for `revision`. For Git without a remote, use the local checkout path relative to Resume as `repository`. For a plain folder omit both fields. Never include credentials.

Write the source record last. A changed input requires a fresh composition. Digests catch stale files. The agent verifies factual accuracy, source identity and publication consent separately.

## Composition

Use [role guidance](roles.md) to choose a focus and the [composition guide](../../.agents/skills/cv-compose/references/composition.md) to map evidence into [catalog entries](catalog.md). The source can use natural headings and tool names in any order. [Owner preferences](../../.agents/rules/data.md#local-preferences) inform the [editorial brief](../../.agents/skills/cv-compose/references/editorial.md#establish-the-brief). The renderer only receives the resulting presentation.

```mermaid
flowchart TD
  A[Local preferences and request] --> B[Editorial brief]
  B --> C[Agent selects evidence]
  D[Biography] --> C
  C --> E[Web and PDF]
  B --> F[Agent checks coverage]
  E --> F
```

## Featured skills

Use [competencies](catalog.md#competencies) for professional skills and `tech` for catalog technologies. A skill group requires a label or group ID and at least one of these lists.

Set `featured: true` on a short skill group to show it alongside the profile highlights. Other groups stay in the sidebar with languages and any sidebar education. The agent chooses the groups and their order. The first rendered group keeps the `#stack` anchor. Omitting the flag keeps the original layout.

## Optional daily activity

Only include `activitySha256` in source.json for a verified `activity.json`. Without that digest the calendar is omitted, even if an old file remains. Record the evidence in `activitySource` for repeatable builds.

Use a Sunday `start` in YYYY-MM-DD format, `counts` with one nonnegative integer per day (1 to 371 days), optional `levels` as one digit from 0 to 4 per day and an optional public activity `url`. Verify dates, length, total and owner against the source. Never infer daily activity from an annual total.

## Images

Use relative paths such as `photo: images/portrait.jpg` and `logo: images/companies/acme.svg`. Use regular PNG, JPEG, WebP or SVG files under `images/`. Map approved images in profile.json. Leave biography prose intact. Review SVGs before use.

Both builds embed only referenced images. An optional `images/favicon.svg` overrides the initials icon. Omit image fields when no picture is available.

## Public Markdown link

Default to private. Only after explicit authorization, add `publicMarkdownUrl` to `source.json`. Use a public HTTPS link to the raw Markdown without credentials, query or fragment. Verify the unauthenticated response matches CV.md and review its entire contents, including material omitted from the visual CV. Omit the field for private sources.

The HTML head advertises the public Markdown. To print a discreet website contact, also set `publicSiteUrl` to the approved HTTPS origin. Repository hints alone never enable these links.

## Education

Keep all qualifications in one section. Use `placement: "sidebar"` for a compact group or `"main"` for the shared timeline at the chosen position in the section list. Main is the default. Keep the published anchor.

```json
{
  "id": "education",
  "kind": "education",
  "placement": "sidebar",
  "items": [
    {
      "title": "Web Application Development",
      "institution": "Example College",
      "start": "Sep 2018",
      "end": "Jun 2020"
    }
  ]
}
```

A title is required. Institution, dates, description, link (`url`) and entry ID are optional. Preserve date precision and omit unknown endpoints. Use `dates` only for an indivisible source label. Keep employment fields on work entries.

Migration. Recompose local inputs from the biography. Replace the former top-level `education` and `school` strings with the section above and refresh the source record. Keep the original Markdown unchanged.

## Public biography downloads

See [agent discovery](agent-discovery.md) for a sample, route map and verification steps.

After explicit approval to republish the **entire** verified biography, set `publishMarkdown: true` alongside both public URLs in `source.json`. This writes the verified bytes to `CV.md` and `index.md` and builds `llms.txt`. Optional `publicRepositoryUrl` and `publicSections` expose approved links only. Each section needs a `title` and a public HTTPS `url` with a fragment on a rendered page. Keep private repository hints separate. Omitting the flag clears those generated files on rebuild.

A public release includes a Schema.org Person with the visible name, title and site. For verified social profiles list exact public contact URLs in `publicProfiles`. Omit this field to skip `sameAs`.
