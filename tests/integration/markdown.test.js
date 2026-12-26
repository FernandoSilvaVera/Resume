const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { compose, testEnv, workspace, run } = require("../fixtures/workspace.cjs");

test("the CLI overrides the local profile and leaves its source intact", t => {
  const root = workspace(t);
  const local = path.join(root, "..", "profile");
  fs.mkdirSync(local);
  fs.writeFileSync(path.join(local, "CV.md"), "Casey works in design.\n");
  fs.writeFileSync(path.join(root, ".env"), "RESUME_LOCAL_PATH=../profile\nRESUME_REPOSITORY=https://example.org/no\n");
  const html = () => fs.readFileSync(path.join(root, "public/index.html"), "utf8");
  compose(root, local, { profile: { name: "Casey", position: "Designer" } });
  run(root, "tools/build.js");
  assert.match(html(), /Casey/);
  const source = path.join(local, "CV.md");
  assert.equal(fs.readFileSync(source, "utf8"), "Casey works in design.\n");
  assert.deepEqual(fs.readdirSync(local), ["CV.md"]);
  assert(!fs.existsSync(path.join(root, "public/CV.md")));
  assert.throws(() => run(root, "tools/build.js", "--profile", "tests/fixtures/CV.md"), /CV.md changed/);
  compose(root);
  run(root, "tools/build.js", "--profile", "tests/fixtures/CV.md");
  assert.match(html(), /Alex Rivera/);
  assert(!fs.existsSync(path.join(root, "profiles")));
});

test("repository hints alone cannot select a CV or generate a site", t => {
  const root = workspace(t);
  const config = path.join(root, ".env");
  fs.writeFileSync(config, "RESUME_REPOSITORY=https://example.org/cv\nRESUME_REF=main\n");
  for (const args of [[], ["--owner"], ["--validate"]]) {
    assert.throws(() => run(root, "tools/build.js", ...args), /RESUME_LOCAL_PATH/);
  }
  assert(!fs.existsSync(path.join(root, "public")));
  assert(!fs.existsSync(path.join(root, "site")));
});

test("environment and CLI paths take precedence without Git on PATH", t => {
  const root = workspace(t);
  const { execFileSync } = require("node:child_process");
  const input = path.resolve(root, "../other profile");
  fs.mkdirSync(input);
  fs.writeFileSync(path.join(input, "CV.md"), "Robin develops applications.\n");
  fs.writeFileSync(path.join(root, ".env"), "RESUME_LOCAL_PATH=missing\n");
  const env = { ...testEnv(), RESUME_LOCAL_PATH: "../other profile/CV.md", PATH: "" };
  const build = (...args) => execFileSync(process.execPath, ["tools/build.js", ...args], { cwd: root, env });
  const html = () => fs.readFileSync(path.join(root, "public/index.html"), "utf8");
  compose(root, input, { profile: { name: "Robin", position: "Developer" } });
  build();
  assert.match(html(), /Robin/);
  compose(root);
  build("--profile", "tests/fixtures");
  assert.match(html(), /Alex Rivera/);
  assert.throws(() => build("--profile", "--owner"), /--profile needs/);
});
