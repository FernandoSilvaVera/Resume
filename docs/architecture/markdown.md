# CV.md contract

[Full example](https://github.com/FernandoSilvaVera/MyResume/blob/main/CV.md) · [Markdown parser](../../src/markdown/profile.js)

One Markdown document holds the editable profile. Keep heading keys in English and write the visible content in the CV language.

```markdown
# Alex Rivera

- role: Software Developer
- locale: en

I build scheduling tools.

## Experience

- title: Work experience
- icon: experience

### Web Developer

- company: Example Studio
- dates: 2023 – present
- sector: desarrollo-web
- tech: javascript, react

I built a booking system.

#### Achievements

- Added accessible keyboard navigation.
```

| Heading | Subsections |
| --- | --- |
| `# Full name` | Required `role`, optional specialty, locale, design, color, photo, description and pdf. Free text is the summary. |
| `## Contact` | `### Display text` with icon and URL |
| `## Highlights` | `### Label` with title, optional icon, detail and URL |
| `## Skills` | `### Group` with comma-separated tech keys |
| `## Education` | education and school fields |
| `## Languages` | languages field |
| `## Experience`, `## Freelance`, `## Projects` | Localized title, optional icon and headingId. Each `###` starts a role or project. |
| `## Section` | Extra section with a unique id and title. Repeat for more sections. |
| `## Contributions` | One fenced JSON block with a Sunday start, counts and optional levels and URL |

Only name and role are required. Keep fields on single lines as `- key: value`. For a multiline field, use a JSON-quoted string with `\n` escapes. Use the shared [catalog](catalog.md) keys. Entry fields are `id`, `company`, `logo`, `initials`, `sector`, `dates`, `tech` and `url`. Free text is the description. End an entry with optional `#### Achievements` and one bullet per achievement.

This is a restricted Markdown dialect. Prefix literal headings or bullets in prose with a backslash. Unsupported sections and fields fail validation. Presentation uses the existing profile schema and escapes text.

## Images

Use relative paths such as `photo: images/portrait.jpg` and `logo: images/companies/acme.svg`. Use regular PNG, JPEG, WebP or SVG files under `images/`. Move existing pictures there and update their paths in CV.md. Review SVGs before use.

Both builds embed only referenced images. An optional `images/favicon.svg` overrides the initials icon. Profiles without images need only CV.md.
