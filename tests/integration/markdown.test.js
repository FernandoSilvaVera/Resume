const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { workspace, run } = require("../fixtures/workspace.cjs");

test("local CV overrides remote configuration and uses the CLI path first", t => {
  const root = workspace(t);
  const local = path.join(root, "docs");
  fs.writeFileSync(path.join(local, "CV.md"), "# Casey\n- role: Designer\n");
  fs.writeFileSync(path.join(root, ".env"), "RESUME_LOCAL_PATH=docs\nRESUME_REPOSITORY=https://example.org/no\n");
  const html = () => fs.readFileSync(path.join(root, "public/index.html"), "utf8");
  run(root, "tools/build.js");
  assert.match(html(), /Casey/);
  run(root, "tools/build.js", "--profile", "profiles/example/CV.md");
  assert.match(html(), /Alex Rivera/);
  fs.writeFileSync(path.join(root, ".env"), "RESUME_REPOSITORY=https://example.org/not-github\n");
  assert.throws(() => run(root, "tools/build.js"), /public GitHub URL/);
  assert.throws(() => run(root, "tools/editor.js"), /local checkout/);
  assert(!fs.existsSync(path.join(root, "profiles/local")));
});
