# Resume

Create a CV with a coding agent. Keep your content in **one CV.md** and generate a static website and A4 PDFs from it.

[Live example](https://cv.fernandosilvavera.com/) · [Design gallery](https://cv.fernandosilvavera.com/comparar.html?view=gallery) · [Blank template](profiles/template/CV.md) · [Filled example](profiles/example/CV.md)

## Start with one prompt

Open this repository in your coding agent. Attach an existing CV if you have one. Paste this prompt and specify your language if needed.

```text
Read AGENTS.md and follow the cv-create skill. Help me create my CV
in my preferred language. Use the material I provide. Ask only for
missing facts, one section at a time. Never invent dates or results.

Use my existing profile or start a separate local profile from
the blank template. Keep my originals intact. Prepare a local preview,
recommend a design and generate a PDF. Show me what needs review.
Keep everything local until I ask you to publish.
```

If the agent cannot discover skills, point it to [cv-create](.agents/skills/cv-create/SKILL.md). Prefer manual editing? See [setup](docs/development/setup.md).

## Continue by task

Pick a prompt and replace bracketed details with your own.

| Task | Prompt |
| --- | --- |
| [Connect](docs/architecture/sources.md) | Connect my local profile at [folder] and verify that the preview shows my CV. Keep the existing document intact. |
| [Import](.agents/skills/cv-create/references/import.md) | Import my attached CV into a new local profile. Flag conflicting dates and show me any details you could not map. |
| [Update a section](.agents/skills/cv-profile/SKILL.md) | Update only [section] using [facts]. Preserve my other entries and show me the changes. |
| [Review](.agents/skills/cv-review/SKILL.md) | Review my CV for [role]. Suggest up to three improvements and flag unsupported claims. Leave the file unchanged. |
| [Compare designs](.agents/skills/cv-appearance/SKILL.md) | Compare two designs using my CV. Show how each reads on mobile and where the A4 pages break. |
| [Export](.agents/skills/cv-pdf/SKILL.md) | Generate my PDF with the selected design and color. Check page breaks and links, then give me the file. |
| [Prepare publication](.agents/skills/cv-publish/SKILL.md) | Check what would become public at [destination]. Show me the files and any privacy concerns. Stop before publishing. |

<details>
<summary><strong>Prompts for each CV section</strong></summary>

Use the [section format](docs/architecture/markdown.md) for field names. The headings stay in English. Visible text follows your CV language. Only name and role are required.

| In CV.md | Prompt |
| --- | --- |
| Name, role and summary | Write a two-sentence introduction for [role] using my confirmed experience. |
| Contact and Highlights | Include only [public links] and [verified credentials]. Leave out my private contact details. |
| Skills, Education and Languages | Group my tools by use. Add [qualification] and only the language levels I provide. |
| Experience | Add my role at [company] with [dates], [responsibilities] and [results]. |
| Freelance | Add [client engagement] separately from employment. Respect [confidentiality limits]. |
| Projects | Add [personal project] with its link, my contribution and the technologies I used. |
| Contributions | Check my supplied activity data and update the calendar only if the dates and counts match. |
| Custom section | Create a section for [talks or publications] with the supplied dates and links. |

</details>

## Where things live

```mermaid
flowchart LR
  A[Your materials] --> B[Agent]
  B --> C[Your CV.md and images]
  C --> D[Resume]
  D --> E[Static website]
  D --> F[A4 PDFs]
```

[MyResume](https://github.com/FernandoSilvaVera/MyResume) shows how a separate public profile works. Your own profile can stay local. The ignored `.env` in Resume selects the [source](docs/architecture/sources.md).

| Root directory | Responsibility |
| --- | --- |
| [.agents/](.agents/skills/) | Skills for creating, editing, reviewing and delivering a CV |
| [.github/](.github/) | Pull request template |
| [docs/](docs/README.md) | Architecture, setup, testing and release guides |
| [profiles/](profiles/) | Blank template, fictional example and ignored local profile |
| [src/](src/) | Profile reader, validation, catalogs, layouts, rendering and export |
| [tests/](tests/) | Integration, browser and PDF checks with fictional data |
| [tools/](tools/) | Build commands, local editor, server and CI checks |
| `public/` | Generated personal website and downloads |
| `site/` | Generated reference release |
| `starter/` | Portable source copy with a blank local CV |

## Contribute

Keep editorial decisions in [skills](.agents/skills/) and follow [AGENTS.md](AGENTS.md). Use code for predictable operations that can be tested. See [architecture](docs/architecture/README.md), [commands](docs/development/commands.md), [tests](docs/testing/README.md), [CI](docs/ci/README.md), [PR workflow](docs/development/workflow.md) and [license](LICENSE).
