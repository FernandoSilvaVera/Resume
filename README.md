# Resume

An agent turns a Markdown biography into a read-only website and A4 PDFs.

[Live CV](https://cv.fernandosilvavera.com/) · [Gallery](https://cv.fernandosilvavera.com/comparar.html?view=gallery) · [Example biography](https://github.com/FernandoSilvaVera/MyResume/blob/main/CV.md)

## Start with an agent

```text
Read AGENTS.md. Use cv-connect to verify my biography at [folder or repository].
Use cv-compose to prepare a CV for [role] in [language].
Follow my profile preferences. Use terms supported by my biography.
Keep my source intact. Check the facts and show a local preview.
Tell me what you left out. Wait for authorization before publishing.
```

Starting from scratch? Use the [authoring skill](https://github.com/FernandoSilvaVera/MyResume/blob/main/.agents/skills/cv-create/SKILL.md) in a separate folder. Any Markdown structure works. Keep your biography private unless you decide to share it.

For repeatable results, keep owner preferences in the profile repository’s AGENTS.md. Describe the audience, items to keep, section order and preferred length. Keep facts in CV.md. See the [editorial guide](.agents/skills/cv-compose/references/editorial.md).

## Prompts by task

| Goal | Prompt |
| --- | --- |
| [Connect](.agents/skills/cv-connect/SKILL.md) | Verify the owner and revision of [repository]. Connect my local copy. |
| [Compose](.agents/skills/cv-compose/SKILL.md) | Focus my CV on [role]. Preserve dates and support each claim with my biography. |
| [Target a vacancy](docs/architecture/roles.md) | Compare [posting] with my biography. Prioritize supported skills and list gaps privately. Keep my actual job titles. |
| [Update](https://github.com/FernandoSilvaVera/MyResume/blob/main/.agents/skills/cv-profile/SKILL.md) | Update [section] with [confirmed facts] in my biography. Refresh the presentation after review. |
| [Review](.agents/skills/cv-review/SKILL.md) | Check coverage and unsupported claims. Leave files unchanged. |
| [Appearance](.agents/skills/cv-appearance/SKILL.md) | Compare two designs at mobile and A4 sizes. |
| [Export](.agents/skills/cv-pdf/SKILL.md) | Generate my PDF and verify breaks and links. |
| [Release](.agents/skills/cv-publish/SKILL.md) | Show what would become public. Stop before publishing. |

## Where things live

```mermaid
flowchart TD
  A[Your Markdown and images] --> B[Agent]
  B --> C[Local presentation]
  C --> D[Resume]
  D --> E[Static website]
  D --> F[A4 PDFs]
```

The agent selects a [local source](docs/architecture/sources.md) in the ignored `.env` and writes the [presentation](docs/architecture/content.md). The engine verifies the inputs and renders offline. The URL in [.env.example](.env.example) is a hint for the agent.

| Root directory | Responsibility |
| --- | --- |
| [.agents/](.agents/skills/) | Product rules and presentation skills |
| [.github/](.github/) | Pull request template |
| [docs/](docs/README.md) | Architecture, setup, testing and release guides |
| [src/](src/) | Profile reader, validation, catalogs, layouts, rendering and PDF generation |
| [tests/](tests/) | Integration, browser and PDF checks with fictional data |
| [tools/](tools/) | Agent tooling for builds, preview and CI checks |
| `.generated/` | Local presentation, source record and optional daily activity |
| `public/` | Generated personal website and downloads |
| `site/` | Generated reference release |

## Contribute

Start with [AGENTS.md](AGENTS.md) and the [product rules](.agents/rules/product.md). See [architecture](docs/architecture/README.md), [commands](docs/development/commands.md), [tests](docs/testing/README.md), [CI](docs/ci/README.md), [PR workflow](docs/development/workflow.md) and [license](LICENSE).
