const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { workspace, run } = require("../fixtures/workspace.cjs");

test("a missing composition never falls back to Markdown or another person", t => {
  const root = workspace(t);
  fs.rmSync(path.join(root, ".generated"), { recursive: true });
  assert.throws(() => run(root, "tools/build.js", "--profile", "tests/fixtures"), /cv-compose/);
  assert(!fs.existsSync(path.join(root, "public")));
});

test("unconfigured builds never fall back to a sample or publish another profile", t => {
  const root = workspace(t);
  for (const args of [[], ["--owner"], ["--validate"]]) {
    assert.throws(() => run(root, "tools/build.js", ...args), /RESUME_LOCAL_PATH/);
  }
  assert(!fs.existsSync(path.join(root, "public")));
  assert(!fs.existsSync(path.join(root, "site")));
});

test("CI can build the fictional fixture explicitly", t => {
  const root = workspace(t);
  run(root, "tools/build.js", "--owner", "--profile", "tests/fixtures");
  const page = fs.readFileSync(path.join(root, "site/index.html"), "utf8");
  assert.match(page, /Alex Rivera/);
  assert(fs.existsSync(path.join(root, "site/favicon.svg")));
});
