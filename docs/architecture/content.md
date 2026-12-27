# Presentation contract

The agent reads a biography in any Markdown style and prepares a local `.generated/` directory in Resume. Keep these files out of commits and public outputs.

```mermaid
flowchart TD
  A[Biography and approved images] --> B[Agent]
  B --> C[Presentation and source record]
  C --> D[Validate and render]
```

- `profile.json` follows the [closed schema](../../src/schema/profile.js). See the [fictional example](../../tests/fixtures/presentation/profile.json) and [validation](../../src/core/profile.js).
- `source.json` records `markdownSha256` and `profileSha256` as lowercase SHA-256 digests of the exact CV.md and profile.json bytes. For Git sources use a credential-free remote URL for `repository` and the full commit ID for `revision`. For Git without a remote, use the local checkout path relative to Resume as `repository`. For a plain folder omit both fields. Never include credentials.

Write the source record last. A changed input requires a fresh composition. Digests catch stale files. The agent verifies factual accuracy, source identity and publication consent separately.

## Composition

Use [role guidance](roles.md) to select facts. The [module map](../../src/structure/resume.json) fixes order and anchors. The [presentation layer](../../src/modules/presentation.js) maps data to shared components. Empty modules disappear. Object key order has no effect.

| Input | Data |
| --- | --- |
| `profile` | Required name and position. Optional specialty, summary, description and photo |
| `contact` | Location, work mode, email, phone and profile URLs |
| `highlights` | Typed ranking, accreditation, freelance total or availability |
| `professionalExperience`, `freelanceExperience` | Position and company. Omit the client for unnamed freelance work |
| `personalExperience` | Project name, optional URL and logo |
| `certifications` | Name and optional issuer |
| `education` | Qualification, optional institution and optional logo |
| `languages` | Unique language codes with registered levels, one per row |

Use one optional `description` paragraph per job, freelance engagement or personal project. Include relevant results in that paragraph.

See [entry fields](../../src/schema/experience.js). Use `YYYY` or `YYYY-MM`. A single `date` stands alone. A `start` with `end: null` means ongoing. Omit an unknown endpoint. The renderer localizes periods.

## Featured skills

Use [catalog IDs](catalog.md) in `technologies` and `competencies` by group. The module map identifies featured groups and the catalog fixes their order. The first visible group keeps the stack anchor.

## Migration

Recompose ignored inputs from each verified biography. For entries with the retired `achievements` field, preserve relevant facts in `description` and remove the old field. Replace free sections, contact rows, language strings and custom skill labels with module data. Refresh digests and validate before rebuilding. Preserve the biography, approved links, locale, design and publication scope. Retire obsolete compositions.

## Optional daily activity

Only include `activitySha256` in source.json for a verified `activity.json`. Without that digest the calendar is omitted, even if an old file remains. Record the evidence in `activitySource` for repeatable builds.

Use a Sunday `start` in YYYY-MM-DD format, `counts` with one nonnegative integer per day (1 to 371 days), optional `levels` as one digit from 0 to 4 per day and an optional public activity `url`. Verify dates, length, total and owner against the source. Never infer daily activity from an annual total.

## Images

Use relative paths such as `photo: images/portrait.jpg` and `logo: images/companies/acme.svg`. Use regular PNG, JPEG, WebP or SVG files under `images/`. Map approved images in profile.json. Leave biography prose intact. Review SVGs before use. For employers without an explicit logo, the [company catalog](catalog.md#company-marks) resolves verified aliases and supplies bundled artwork. Optional initials remain the fallback.

Both builds embed only referenced images. An optional `images/favicon.svg` overrides the initials icon. Omit image fields when no picture is available.

## Public Markdown link

Default to private. Only after explicit authorization, add `publicMarkdownUrl` to `source.json`. Use a public HTTPS link to the raw Markdown without credentials, query or fragment. Verify the unauthenticated response matches CV.md and review its entire contents, including material omitted from the visual CV. Omit the field for private sources.

The HTML head advertises the public Markdown. To print a discreet website contact, also set `publicSiteUrl` to the approved HTTPS origin. Repository hints alone never enable these links.

## Education

Use one `education` list. At the [configured employment threshold](../../src/structure/resume.json), it moves to the sidebar. Otherwise it closes the main column. Both views keep the education anchor.

Set `logo` to an approved [image](#images) such as `images/education/academy.png` to display it beside the institution in either position. Without an explicit logo, only a verified [catalog alias](catalog.md#company-marks) for `institution` supplies artwork. Unmatched institutions stay text-only. If the institution is omitted, an explicit logo accompanies the qualification instead.

## Public biography downloads

See [agent discovery](agent-discovery.md) for a sample, route map and verification steps.

After explicit approval to republish the **entire** verified biography, set `publishMarkdown: true` alongside both public URLs in `source.json`. This writes the verified bytes to `CV.md` and `index.md` and builds `llms.txt`. Optional `publicRepositoryUrl` and `publicSections` expose approved links only. Each section needs a `title` and a public HTTPS `url` with a fragment on a rendered page. Keep private repository hints separate. Omitting the flag clears those generated files on rebuild.

A public release includes a Schema.org Person with the visible name, title and site. For verified social profiles list exact public contact URLs in `publicProfiles`. Omit this field to skip `sameAs`.
