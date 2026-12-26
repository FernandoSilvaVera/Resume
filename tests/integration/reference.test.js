const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { compose, workspace, run } = require("../fixtures/workspace.cjs");

test("both builds use only selected images and the optional favicon", t => {
  const root = workspace(t);
  const fixture = path.resolve(root, "../demo");
  const icon = '<svg xmlns="http://www.w3.org/2000/svg"><title>AE</title></svg>';
  fs.mkdirSync(path.join(fixture, "images"), { recursive: true });
  fs.mkdirSync(path.join(fixture, "static"));
  fs.writeFileSync(path.join(fixture, "CV.md"), "Alex develops applications.\n");
  fs.writeFileSync(path.join(fixture, "images/avatar.svg"), icon);
  fs.writeFileSync(path.join(fixture, "images/favicon.svg"), icon);
  fs.writeFileSync(path.join(fixture, "images/private.svg"), "private");
  fs.writeFileSync(path.join(fixture, "static/extra.pdf"), "private");
  compose(root, fixture, { profile: { name: "Alex", position: "Developer", photo: "images/avatar.svg" } });
  for (const [dir, args] of [["public", []], ["site", ["--owner"]]]) {
    run(root, "tools/build.js", "--profile", fixture, ...args);
    const output = path.join(root, dir);
    const html = fs.readFileSync(path.join(output, "index.html"), "utf8");
    assert(html.includes("data:image/svg+xml;base64," + Buffer.from(icon).toString("base64")));
    assert.equal(fs.readFileSync(path.join(output, "favicon.svg"), "utf8"), icon);
    assert(!fs.existsSync(path.join(output, "extra.pdf")));
    assert(!fs.existsSync(path.join(output, "images")));
    assert(!fs.existsSync(path.join(output, "cv/index.html")));
  }
});

test("validation rejects images outside images/ before publishing", t => {
  const root = workspace(t);
  const fixture = path.join(root, "tests/fixtures");
  fs.mkdirSync(path.join(fixture, "images"));
  fs.writeFileSync(path.join(fixture, "other.svg"), "private");
  fs.symlinkSync("../other.svg", path.join(fixture, "images/alias.svg"));
  for (const file of ["other.svg", "images/../other.svg", "images/alias.svg", "images/x.html"]) {
    compose(root, fixture, { profile: { name: "Alex", position: "Developer", photo: file } });
    assert.throws(() => run(root, "tools/build.js", "--validate", "--profile", fixture), /Invalid image|photo: invalid format/);
  }
  assert(!fs.existsSync(path.join(root, "public")));
});

test("rebuilds preserve generated PDFs and guard the release destination", t => {
  const root = workspace(t);
  const fixture = path.resolve(root, "../demo");
  fs.mkdirSync(fixture);
  fs.writeFileSync(path.join(fixture, "CV.md"), "Alex Example develops software.\n");
  compose(root, fixture, { profile: { name: "Alex Example", position: "Developer" }, pdf: "Example.pdf" });
  const build = () => run(root, "tools/build.js", "--owner", "--profile", fixture);
  build();
  fs.mkdirSync(path.join(root, "site/cv"));
  fs.writeFileSync(path.join(root, "site/cv/Example.pdf"), "rendered");
  build();
  assert.match(fs.readFileSync(path.join(root, "site/index.html"), "utf8"), /data-pdf=""/);
  compose(root);
  fs.writeFileSync(path.join(root, ".env"), "RESUME_LOCAL_PATH=tests/fixtures");
  assert.throws(() => run(root, "tools/build.js", "--owner"), /before switching release profiles/);
  assert.throws(() => run(root, "tools/ci/check-site.js"), /before switching release profiles/);
  assert.equal(fs.readFileSync(path.join(root, ".site-source"), "utf8"), fs.realpathSync(fixture));
  assert.equal(fs.readFileSync(path.join(root, "site/cv/Example.pdf"), "utf8"), "rendered");
});
