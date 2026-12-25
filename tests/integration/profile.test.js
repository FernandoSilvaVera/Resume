const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { workspace, run } = require("../fixtures/workspace.cjs");

test("initialization refreshes editor suggestions and preserves the local CV", t => {
  const root = workspace(t);
  const init = () => run(root, "tools/build.js", "--init");
  init();
  const local = path.join(root, "profiles/local");
  const file = path.join(local, "cv.json");
  const original = JSON.stringify({ name: "Test", role: "Engineering" });
  fs.writeFileSync(file, original);
  init();
  assert.equal(fs.readFileSync(file, "utf8"), original);
  assert(require(path.join(local, "schema.json")).properties.design.enum.includes("editorial"));
  run(root, "tools/build.js", "--validate");
  assert(!fs.existsSync(path.join(root, "public")));
});
