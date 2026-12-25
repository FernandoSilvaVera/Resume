const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { workspace, run } = require("../fixtures/workspace.cjs");

test("a new CV starts without example facts and an existing folder is never overwritten", t => {
  const root = workspace(t);
  const pathToCV = path.join(root, "first");
  const create = () => run(root, "tools/new-profile.js", pathToCV);
  create();
  const file = path.join(pathToCV, "CV.md");
  assert.doesNotMatch(fs.readFileSync(file, "utf8"), /@|Alex Rivera|Atlas Example/);
  run(root, "tools/build.js", "--profile", pathToCV);
  fs.writeFileSync(file, "preserve");
  assert.throws(create);
  assert.equal(fs.readFileSync(file, "utf8"), "preserve");
});

test("the default site uses a fictional CV and needs no external source", t => {
  const root = workspace(t);
  run(root, "tools/build.js", "--owner");
  const page = fs.readFileSync(path.join(root, "site/index.html"), "utf8");
  assert.match(page, /Alex Rivera/);
  assert(fs.existsSync(path.join(root, "site/favicon.svg")));
});
