# Portable export

Run `npm run starter` once per new workspace. [The manifest](../../src/export/starter.js) combines build sources with [browser resources](../../tools/build.js). It rejects an existing destination.

Check independence with `node .agents/skills/cv-starter/scripts/check.cjs`. The test removes its temporary source copy, edits a fictional name and rebuilds. Keep reference inputs and local profiles out of the manifest.
