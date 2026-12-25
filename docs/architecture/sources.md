# Profile sources

The agent connects a [blank template](../../.agents/skills/cv-create/assets/template/), an existing folder or a [repository checkout](../../.agents/skills/cv-connect/references/checkout.md). The engine reads one local [CV.md](markdown.md) and its assets. A local build never needs Git or a network connection.

```mermaid
flowchart LR
  A[Agent] --> B[Local CV.md and assets]
  B --> C[Validate and render]
  C --> D[Website and PDFs]
```

[Validation](../../src/core/profile.js) checks fields against the schema and current catalog keys. Run `npm run cv:validate` to check a profile without writing output.

## Configuration

| Setting | Consumer | Purpose |
| --- | --- | --- |
| `RESUME_LOCAL_PATH` | Engine | Folder or CV.md, absolute or relative to Resume |
| `RESUME_REPOSITORY` | Agent | Optional repository URL |
| `RESUME_REF` | Agent | Optional branch, tag or commit |

[.env.example](../../.env.example) describes the public [MyResume](https://github.com/FernandoSilvaVera/MyResume) reference. The agent sets the selected folder in Resume's ignored `.env`. Copying the example alone selects nothing. Keep secrets and personal files out of the engine repository.

## Selection order

1. `--profile` overrides one build or validation. Relative arguments use the command's working directory.
2. A process-level `RESUME_LOCAL_PATH` overrides the same key in `.env`.
3. Without a local path, or if CV.md is missing, the command stops. No other profile is selected.

For a connected sibling profile, use `RESUME_LOCAL_PATH=../MyResume` across validation, preview, PDF generation and [release checks](../deployment/README.md). A single-command override does not persist. Check [profile images](markdown.md#images) before release.

## Migrating URL-only configurations

The agent checks out the selected revision, verifies the identity and sets the local path. Keep the URL and ref only as matching hints. A different profile starts with its own local folder. The agent preserves relative images, links and embedded contributions.
