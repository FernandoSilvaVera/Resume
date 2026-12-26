# Resume

An agent turns a Markdown biography into a read-only website and A4 PDFs.

[Live CV](https://cv.fernandosilvavera.com/) · [Gallery](https://cv.fernandosilvavera.com/comparar.html?view=gallery) · [Reference CV · Fernando Silva Vera](https://github.com/FernandoSilvaVera/MyResume/blob/main/CV.md)

## Start with an agent

Clone Resume and open it in your coding agent. Use Node 22. Choose a prompt and replace the brackets. The agent follows [cv-start](.agents/skills/cv-start/SKILL.md) and handles [setup](docs/development/setup.md).

### Start from scratch

```text
Read AGENTS.md and use cv-start. Interview me in my language.
Create a separate local biography, then show my website and PDF.
Keep everything local.
```

### Import a CV

```text
Read AGENTS.md and use cv-start with my attached CV.
Check unclear facts with me. Prepare my biography in a separate folder.
Show a local preview and PDF for [role] in [language].
```

### Use a biography repository

```text
Read AGENTS.md and use cv-start. Connect [repository URL or folder]
and save this selection locally. Prepare my CV for [role] in [language].
Leave the source unchanged. Show the local website, PDF and any omissions.
```

A biography repository needs only `CV.md` and optional pictures under `images/`. Write naturally in any Markdown structure. The agent fills [predefined modules](docs/architecture/content.md#composition). Keep [personal preferences](.agents/rules/data.md#local-preferences) in Resume. Publishing requires a separate decision.

### Reopen a generated CV

Ask the agent to serve the existing preview with `npm run serve`. After a PDF export, `npm start` rebuilds the website and clears the generated downloads. To update the content, use the sync prompt below.

## Prompts by task

| Goal | Prompt |
| --- | --- |
| [Create](.agents/skills/cv-create/SKILL.md) | Interview me in my language. Draft a biography in a new folder using only my facts and images. |
| [Connect](.agents/skills/cv-connect/SKILL.md) | Verify the owner and revision of [repository]. Connect my local copy. |
| [Compose](.agents/skills/cv-compose/SKILL.md) | Focus my CV on [role]. Preserve dates and support each claim with my biography. |
| [Target a vacancy](docs/architecture/roles.md) | Use [posting] to prepare a separate local PDF. Keep my general CV intact, prioritize evidence and report gaps privately. |
| [Sync](.agents/skills/cv-sync/SKILL.md) | Check my connected biography for changes. Refresh the local website and PDF, keep my design and summarize the differences. |
| [Update](.agents/skills/cv-profile/SKILL.md) | Update [section] with [confirmed facts] in my biography. Refresh the presentation after review. |
| [Review](.agents/skills/cv-review/SKILL.md) | Check coverage and unsupported claims. Leave files unchanged. |
| [Appearance](.agents/skills/cv-appearance/SKILL.md) | Compare two designs at mobile and A4 sizes. |
| [Export](.agents/skills/cv-pdf/SKILL.md) | Generate my PDF and verify breaks and links. |
| [Release](.agents/skills/cv-publish/SKILL.md) | Show what would become public. Stop before publishing. |

## Where things live

```mermaid
flowchart TD
  A[Your Markdown and images] --> B[Agent]
  G[Resume skills and local preferences] --> B
  B --> C[Local presentation]
  C --> D[Resume]
  D --> E[Static website]
  D --> F[A4 PDFs]
```

The agent selects a [local source](docs/architecture/sources.md) in the ignored `.env` and writes the [presentation](docs/architecture/content.md). The engine verifies the inputs and renders offline. The URL in [.env.example](.env.example) is a hint for the agent.

| Root directory | Responsibility |
| --- | --- |
| [.agents/](.agents/skills/) | Product rules, biography and presentation skills |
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
