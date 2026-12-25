const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const test = require("node:test");
const { randomUUID } = require("node:crypto");
const { workspace, run } = require("../fixtures/workspace.cjs");

function checkFiles(dir, marker) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    assert(!entry.isSymbolicLink(), "Unexpected export symlink");
    if (entry.isDirectory()) checkFiles(file, marker);
    else assert(!fs.readFileSync(file).includes(marker), "Private marker in export");
  }
}

test("the exported starter rebuilds independently without private data", t => {
  const source = workspace(t);
  const marker = randomUUID();
  const app = path.join(source, "..", "app");
  for (const name of ["profiles/local", "profiles/fernando", "profile", "site/assets/img", "site/cv", "public"]) {
    const dir = path.join(source, name);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "test.json"), marker);
  }
  run(source, "src/export/starter.js");
  fs.renameSync(path.join(source, "starter"), app);
  fs.rmSync(source, { recursive: true });
  for (const name of ["profiles/fernando", "site/assets/img", "site/cv", "node_modules", ".git"]) {
    assert(!fs.existsSync(path.join(app, name)), "Unexpected starter resource " + name);
  }
  const profile = path.join(app, "profiles/local/cv.json");
  const custom = JSON.parse(fs.readFileSync(profile));
  assert.deepEqual(custom, require("../../profiles/example/cv.json"));
  run(app, "--test", "src/**/*.test.js");
  custom.name = "Vega Example";
  fs.writeFileSync(profile, JSON.stringify(custom));
  run(app, "tools/build.js", "--init");
  run(app, "tools/build.js");
  assert(fs.readFileSync(path.join(app, "public/index.html"), "utf8").includes(custom.name));
  assert(fs.existsSync(path.join(app, "public/comparar.html")));
  checkFiles(app, marker);
});
