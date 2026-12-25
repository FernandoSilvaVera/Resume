const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { workspace, run } = require("../fixtures/workspace.cjs");

test("the template works in a separate folder without inheriting example facts", t => {
  const root = workspace(t);
  const target = path.join(root, "..", "first");
  fs.cpSync(path.join(root, ".agents/skills/cv-create/assets/template"), target, { recursive: true });
  assert.deepEqual(fs.readdirSync(target).sort(), [".gitignore", "AGENTS.md", "CV.md"]);
  const file = path.join(target, "CV.md");
  assert.doesNotMatch(fs.readFileSync(file, "utf8"), /@|Alex Rivera|Atlas Example/);
  fs.writeFileSync(file, fs.readFileSync(file, "utf8").replace("Your name", "Vega Example"));
  fs.writeFileSync(path.join(root, ".env"), "RESUME_LOCAL_PATH=../first");
  run(root, "tools/build.js");
  assert.match(fs.readFileSync(path.join(root, "public/index.html"), "utf8"), /Vega Example/);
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
