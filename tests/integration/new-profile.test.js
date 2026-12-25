const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { workspace, run } = require("../fixtures/workspace.cjs");

test("the template works in a separate folder without inheriting example facts", t => {
  const root = workspace(t);
  const target = path.join(root, "..", "first");
  fs.cpSync(path.join(root, "profiles/template"), target, { recursive: true });
  const file = path.join(target, "CV.md");
  assert.doesNotMatch(fs.readFileSync(file, "utf8"), /@|Alex Rivera|Atlas Example/);
  fs.writeFileSync(file, fs.readFileSync(file, "utf8").replace("Your name", "Vega Example"));
  fs.writeFileSync(path.join(root, ".env"), "RESUME_LOCAL_PATH=../first");
  run(root, "tools/build.js");
  assert.match(fs.readFileSync(path.join(root, "public/index.html"), "utf8"), /Vega Example/);
});

test("the default site uses a fictional CV and needs no external source", t => {
  const root = workspace(t);
  run(root, "tools/build.js", "--owner");
  const page = fs.readFileSync(path.join(root, "site/index.html"), "utf8");
  assert.match(page, /Alex Rivera/);
  assert(fs.existsSync(path.join(root, "site/favicon.svg")));
});
