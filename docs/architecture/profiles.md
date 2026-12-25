# Profiles

[Example](../../profiles/example/cv.json) · [Editor schema](../../src/core/profile.schema.json)

Before upgrading, move an existing `profile/cv.json` and its sibling assets to `profiles/local/`. The builder never imports the previous directory.

Run `npm run cv:init` to copy `profiles/example/cv.json` into `profiles/local/` once. Git ignores the local folder. Keep a separate backup.

See [Markdown profiles and GitHub sources](sources.md).

The same rules power the CLI and VS Code. [Profile validation](../../src/core/profile.js) adds live catalog keys and appearance choices to the schema. Initialization and local builds refresh `profiles/local/schema.json`. Run `npm run cv:validate` to check the profile without rebuilding the site.

The default release uses the fictional Markdown example. For a trusted local profile, the release command copies its optional `static/` folder and renders an optional `versions.html`. Include only public assets there. Store private files outside it. Use [the setup guide](../development/setup.md) for field examples.
