const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { workspace, run } = require("../fixtures/workspace.cjs");

test("a second site build preserves generated PDFs but refreshes static downloads", t => {
  const root = workspace(t);
  const fixture = path.join(root, "profiles/demo");
  fs.mkdirSync(path.join(fixture, "static/cv/designs"), { recursive: true });
  fs.writeFileSync(path.join(root, "package.json"), JSON.stringify({ siteProfile: "demo/profile.json" }));
  fs.writeFileSync(path.join(fixture, "profile.json"), JSON.stringify({
    name: "Alex Example", role: "Developer", pdf: "Example.pdf"
  }));
  const files = ["Example.pdf", "designs/tecnico-azul.pdf", "guide.pdf"];
  for (const file of files) fs.writeFileSync(path.join(fixture, "static/cv", file), "seed");
  const build = () => run(root, "tools/build.js", "--owner");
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
});
