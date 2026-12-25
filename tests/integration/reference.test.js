const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { workspace, run } = require("../fixtures/workspace.cjs");

test("a second site build preserves generated PDFs but refreshes static downloads", t => {
  const root = workspace(t);
  const fixture = path.resolve(root, "../demo");
  fs.mkdirSync(path.join(fixture, "static/cv/designs"), { recursive: true });
  fs.writeFileSync(path.join(fixture, "CV.md"), "# Alex Example\n- role: Developer\n- pdf: Example.pdf\n");
  const files = ["Example.pdf", "designs/tecnico-azul.pdf", "guide.pdf"];
  for (const file of files) fs.writeFileSync(path.join(fixture, "static/cv", file), "seed");
  const build = () => run(root, "tools/build.js", "--owner", "--profile", fixture);
  build();
  for (const file of files) {
    const output = path.join(root, "site/cv", file);
    assert.equal(fs.readFileSync(output, "utf8"), "seed");
    fs.writeFileSync(output, "rendered");
  }
  build();
  for (const file of files) {
    assert.equal(fs.readFileSync(path.join(root, "site/cv", file), "utf8"),
      file === "guide.pdf" ? "seed" : "rendered");
  }
  fs.writeFileSync(path.join(root, ".env"), "RESUME_LOCAL_PATH=tests/fixtures");
  assert.throws(() => run(root, "tools/build.js", "--owner"), /before switching release profiles/);
  assert.throws(() => run(root, "tools/ci/check-site.js"), /before switching release profiles/);
  assert.equal(fs.readFileSync(path.join(root, ".site-source"), "utf8"), fs.realpathSync(fixture));
  assert.equal(fs.readFileSync(path.join(root, "site/cv/Example.pdf"), "utf8"), "rendered");
});

test("edition templates own their labels and link to available downloads", t => {
  const root = workspace(t);
  const profile = path.join(root, "tests/fixtures");
  const build = () => run(root, "tools/build.js", "--owner", "--profile", profile);
  const archive = () => fs.readFileSync(path.join(root, "site/cv/index.html"), "utf8");
  fs.writeFileSync(path.join(profile, "versions.html"),
    '<a {{primaryLink}}>My edition</a><a href="older.pdf">Archive</a><a href="https://example.org/cv.pdf">External</a>');
  fs.mkdirSync(path.join(profile, "static/cv"), { recursive: true });
  fs.writeFileSync(path.join(profile, "static/cv/older.pdf"), "archive");
  build();
  assert(archive().includes('<a href="../">My edition</a>'));
  assert.match(archive(), /href="older\.pdf\?v=[0-9a-f]{12}"/);
  assert(archive().includes('href="https://example.org/cv.pdf"'));
  fs.mkdirSync(path.join(root, "site/cv/designs"), { recursive: true });
  for (const name of require("../../tools/build").downloadFiles("CV.pdf")) {
    fs.writeFileSync(path.join(root, "site", name), "current");
  }
  build();
  assert.match(archive(), /<a href="CV\.pdf\?v=[0-9a-f]{12}" download>My edition<\/a>/);
});
