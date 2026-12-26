const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { compose, workspace, run } = require("../fixtures/workspace.cjs");

test("validation leaves the original biography untouched", t => {
  const root = workspace(t);
  const local = path.resolve(root, "../mine");
  fs.mkdirSync(local);
  const file = path.join(local, "CV.md");
  const original = "Casey works in engineering.\n";
  fs.writeFileSync(file, original);
  compose(root, local, { profile: { name: "Casey", position: "Engineering" } });
  run(root, "tools/build.js", "--validate", "--profile", local);
  assert.deepEqual(fs.readdirSync(local), ["CV.md"]);
  assert.equal(fs.readFileSync(file, "utf8"), original);
  assert(!fs.existsSync(path.join(root, "public")));
});

test("missing Markdown stops the build without masking an old CV", t => {
  const root = workspace(t);
  const local = path.resolve(root, "../mine");
  fs.mkdirSync(local);
  fs.writeFileSync(path.join(local, "cv.json"), "{}");
  assert.throws(() => run(root, "tools/build.js", "--profile", local), /Missing CV.md/);
  assert.deepEqual(fs.readdirSync(local), ["cv.json"]);
  assert(!fs.existsSync(path.join(root, "public")));
});
