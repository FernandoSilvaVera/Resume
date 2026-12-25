# Portable export

Run `npm run starter` once per new workspace. [The manifest](../../src/export/starter.js) combines build sources with [browser resources](../../tools/build.js). It rejects an existing destination.

Check independence with `npm run test:starter`. The test removes its temporary source copy, edits the starter's blank `profiles/local/CV.md` and rebuilds. Keep reference inputs and local profiles out of the manifest.
