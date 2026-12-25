# Profiles

Each profile has one [CV.md](markdown.md). See the [template](../../.agents/skills/cv-create/assets/template/CV.md), [public example](https://github.com/FernandoSilvaVera/MyResume/blob/main/CV.md) and [source selection](sources.md).

The parser applies [validation](../../src/core/profile.js). Catalogs supply the current sector, icon, technology, design and palette keys. Run `npm run cv:validate` without changing the profile or its output.

## Moving an existing CV

Keep the original file and assets until the new preview is verified. For older JSON profiles, ask the agent to map fields to [Markdown sections](markdown.md) in a new directory. Preserve IDs, links and relative images. Embed verified daily activity in Contributions. Flag unmapped fields. Compare the rendered content with the original before switching `RESUME_LOCAL_PATH`.

Use [release instructions](../deployment/README.md) for trusted public assets and archived editions.
