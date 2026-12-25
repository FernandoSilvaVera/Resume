const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const { execFileSync } = require("node:child_process");

test("a second site build preserves generated PDFs but refreshes static downloads", t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "resume-site-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  for (const dir of ["src", "tools"]) {
    fs.cpSync(path.resolve(__dirname, "..", dir), path.join(root, dir), { recursive: true });
  }
  const fixture = path.join(root, "profiles/demo");
  fs.mkdirSync(path.join(fixture, "static/cv/designs"), { recursive: true });
  fs.writeFileSync(path.join(root, "package.json"), JSON.stringify({ siteProfile: "demo/profile.json" }));
  fs.writeFileSync(path.join(fixture, "profile.json"), JSON.stringify({
    name: "Alex Example", role: "Developer", pdf: "Example.pdf"
  }));
  const files = ["Example.pdf", "designs/tecnico-azul.pdf", "guide.pdf"];
  for (const file of files) fs.writeFileSync(path.join(fixture, "static/cv", file), "seed");
  const build = () => execFileSync(process.execPath, ["tools/build.js", "--owner"], { cwd: root });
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
