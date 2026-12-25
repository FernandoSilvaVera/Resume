const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { workspace, run } = require("../fixtures/workspace.cjs");

test("validation only reads the local Markdown and never initializes a second profile", t => {
  const root = workspace(t);
  const local = path.join(root, "profiles/local");
  fs.mkdirSync(local);
  const file = path.join(local, "CV.md");
  const original = "# Casey\n- role: Engineering\n";
  fs.writeFileSync(file, original);
  run(root, "tools/build.js", "--validate");
  assert.deepEqual(fs.readdirSync(local), ["CV.md"]);
  assert.equal(fs.readFileSync(file, "utf8"), original);
  assert(!fs.existsSync(path.join(root, "public")));
});

test("missing Markdown stops the build and editor without masking an old CV", t => {
  const root = workspace(t);
  const local = path.join(root, "profiles/local");
  fs.mkdirSync(local);
  fs.writeFileSync(path.join(local, "cv.json"), "{}");
  for (const command of ["tools/build.js", "tools/editor.js"]) {
    assert.throws(() => run(root, command), /Missing CV.md/);
  }
  assert.deepEqual(fs.readdirSync(local), ["cv.json"]);
  assert(!fs.existsSync(path.join(root, "public")));
});
