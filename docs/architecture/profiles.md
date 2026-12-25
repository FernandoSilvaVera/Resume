# Profiles

[Example](../../examples/profile.json) · [Editor schema](../../src/core/profile.schema.json)

`npm run cv:init` seeds `profiles/local/cv.json` once. If only `profile/cv.json` exists, the builder keeps using it. Move that whole directory to `profiles/local/` to migrate images and activity together. Git ignores both local paths.

The reference uses `package.json` → `siteProfile` and its sibling `static/` folder. Include only public assets there. Store private files outside it. Use [the setup guide](../development/setup.md) for field examples.
