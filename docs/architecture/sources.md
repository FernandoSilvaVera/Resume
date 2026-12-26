# Profile sources

The agent reads a local CV.md with any headings and no length limit. A biography repository contains only this document and approved files in `images/`. Use Resume to [create](../../.agents/skills/cv-create/SKILL.md) or [update](../../.agents/skills/cv-profile/SKILL.md) the biography. Keep all [presentation choices](../../.agents/rules/data.md#local-preferences) in Resume. For Git sources, follow [checkout and update](../../.agents/skills/cv-connect/references/checkout.md). The engine uses the document bytes to check the [composition](content.md) and resolves approved images. Rendering needs neither Git nor a network connection.

Run `npm run cv:validate` after composing. This checks inputs without writing output.

## Configuration

| Setting | Consumer | Purpose |
| --- | --- | --- |
| `RESUME_LOCAL_PATH` | Engine | Folder or CV.md, absolute or relative to Resume |
| `RESUME_REPOSITORY` | Agent | Optional repository URL |
| `RESUME_REF` | Agent | Optional branch, tag or commit |

[.env.example](../../.env.example) describes the public [MyResume](https://github.com/FernandoSilvaVera/MyResume) reference. For a persistent default, set the selected folder in Resume's ignored `.env`. Copying the example alone selects nothing. Keep secrets and personal files out of the engine repository.

## Saving a connection

The agent can start with a URL alone. It verifies the [checkout](../../.agents/skills/cv-connect/references/checkout.md) before saving these keys in Resume’s ignored `.env`. The build reads only the local path.

- Git source. Save the verified credential-free remote, selected branch, tag or full commit, and local checkout path. Keep a moving branch name for future updates. Only during composition, record its resolved commit in [source.json](content.md) after preparing the matching presentation.
- Folder only. Save the path and clear both Git hints. Quote paths containing spaces or a hash. Relative paths in `.env` start at the Resume root.
- Preserve other settings and existing user work. Avoid duplicate keys. Check for an overriding process variable. Never copy a biography repository’s environment file.

On failure keep the previous selection and report the mismatch. A connection alone leaves `.generated/` and existing outputs untouched. They are unverified for the new selection until composition.

## Selection order

1. `--profile` overrides one build or validation. Relative arguments use the command's working directory.
2. A process-level `RESUME_LOCAL_PATH` overrides the same key in `.env`.
3. Without a local path, or if CV.md is missing, the command stops. No other profile is selected.

For a connected sibling profile, use `RESUME_LOCAL_PATH=../MyResume` across validation, preview, PDF generation and [release checks](../deployment/README.md). A single-command override does not persist. Check [profile images](content.md#images) before release.

Recompose for every changed source. A path override also needs matching inputs in Resume/.generated/.
