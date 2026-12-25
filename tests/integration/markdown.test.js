const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { workspace, run } = require("../fixtures/workspace.cjs");

test("local CV overrides remote configuration and uses the CLI path first", t => {
  const root = workspace(t);
  const local = path.join(root, "..", "profile");
  fs.mkdirSync(local);
  fs.writeFileSync(path.join(local, "CV.md"), "# Casey\n- role: Designer\n");
  fs.writeFileSync(path.join(root, ".env"), "RESUME_LOCAL_PATH=../profile\nRESUME_REPOSITORY=https://example.org/no\n");
  const html = () => fs.readFileSync(path.join(root, "public/index.html"), "utf8");
  run(root, "tools/build.js");
  assert.match(html(), /Casey/);
  const source = path.join(local, "CV.md");
  assert.equal(fs.readFileSync(source, "utf8"), "# Casey\n- role: Designer\n");
  assert.deepEqual(fs.readdirSync(local), ["CV.md"]);
  assert(!fs.existsSync(path.join(root, "public/CV.md")));
  run(root, "tools/build.js", "--profile", "profiles/example/CV.md");
  assert.match(html(), /Alex Rivera/);
  fs.writeFileSync(path.join(root, ".env"), "RESUME_REPOSITORY=https://example.org/not-github\n");
  assert.throws(() => run(root, "tools/build.js"), /public GitHub URL/);
  assert.throws(() => run(root, "tools/build.js", "--owner"), /local checkout/);
  assert(!fs.existsSync(path.join(root, "profiles/local")));
});
