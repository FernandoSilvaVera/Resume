# Role guidance

The agent selects a focus from the requested audience and the biography. Role guidance lives in [cv-compose](../../.agents/skills/cv-compose/SKILL.md). The engine accepts free text for role and specialty.

```mermaid
flowchart TD
  A[Biography evidence] --> B[Agent]
  C[Target role and vacancy] --> B
  D[Keywords and catalog] --> B
  B --> E[Supported claims and selected IDs]
  E --> F[Local composition]
```

Read the [keyword method](../../.agents/skills/cv-compose/references/keywords.md) and only the relevant guide.

| Focus | Evidence to look for |
| --- | --- |
| [Backend](../../.agents/skills/cv-compose/references/roles/backend.md) | API behavior and persistence |
| [Frontend](../../.agents/skills/cv-compose/references/roles/frontend.md) | User flows and browser behavior |
| [Full stack](../../.agents/skills/cv-compose/references/roles/full-stack.md) | Work across the interface and service |
| [AI engineer](../../.agents/skills/cv-compose/references/roles/ai-engineer.md) | Model integration, retrieval and evaluation |
| [AI agent developer](../../.agents/skills/cv-compose/references/roles/ai-agent-developer.md) | Tool use, orchestration and boundaries |
| [Tech lead](../../.agents/skills/cv-compose/references/roles/tech-lead.md) | Decisions, team scope and delivery |
| [DevOps](../../.agents/skills/cv-compose/references/roles/devops.md) | Infrastructure, delivery and operations |

Other roles work without a guide. Add a guide only for recurring needs. Link it here, use existing [group IDs](catalog.md#technology-groups) and include a concrete evidence boundary. Reserve inline code in role guides for group IDs so the [reference check](../../tests/integration/composition.test.js) can validate them.
