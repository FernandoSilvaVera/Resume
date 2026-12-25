# Resume

Build a static CV from one profile. Keep the public example, local data and reference site separate.

## Start here

| Path | Responsibility |
| --- | --- |
| [README](README.md) | How to run the project and where files live |
| [docs](docs/README.md) | Architecture, checks and delivery |
| [.agents/skills](.agents/skills/) | Repeatable CV tasks |
| [.github](.github/) | Pull request template and automation |
| [profiles](profiles/AGENTS.md) | Reference data and assets |
| [examples](examples/) | Fictional profiles |
| [src](docs/architecture/README.md) | Independent CV modules |
| [tools](tools/AGENTS.md) | Local server and build commands |
| [tests](tests/) | Integration and visual checks |
| public, site, starter | Local build, reference build and portable sources |
| [legacy](legacy/bootstrap/) | Historical Bootstrap theme |

Read the local guide for each affected area, including when working from the root. Follow [the contribution workflow](docs/development/workflow.md).

## Module guides

[Architecture](docs/architecture/README.md) · [Frontend](docs/architecture/frontend.md) · [Tailwind](docs/design-system/tailwind.md)

[Web](src/web/AGENTS.md) · [Design system](src/design-system/AGENTS.md) · [PDF](src/pdf/AGENTS.md) · [Export](src/export/AGENTS.md)

## Contracts

- Use English for project text, reviews and commits. Preserve the language and facts of each CV.
- Use Node 22. Keep basic CV generation dependency-free. Use fictional data in tests and screenshots.
- Preserve section anchors, design and color URLs, brand colors and A4 page breaks.
- Change sources first. Never publish a repository root or include a private profile in an export.
- Run [checks for affected consumers](docs/testing/README.md). Report evidence and gaps. Update links when paths change.

## Skills

Use `$cv-profile` for profile edits, `$cv-appearance` for layouts and palettes, `$cv-pdf` for print or downloads and `$cv-starter` for portable exports.
