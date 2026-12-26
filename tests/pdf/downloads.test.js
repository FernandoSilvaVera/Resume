const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const { execFileSync } = require("node:child_process");
const { colors, designs, resolve } = require("../../src/core/appearance");
const { testEnv, workspace, buildLongProfile, example, compose, run } = require("../fixtures/workspace.cjs");

test("generated downloads preserve tagged reading order, A4 pages, links and one-day annotations", t => {
  const root = workspace(t);
  const entries = buildLongProfile(root, [1], {
    publicMarkdownUrl: "https://example.org/CV.md", publicSiteUrl: "https://cv.example.org/",
    publishMarkdown: true, publicRepositoryUrl: "https://example.org/repo",
  });
  // Use the installed test browser without copying node_modules into the fixture.
  execFileSync(process.execPath, ["src/pdf/build-presentations.js"], {
    cwd: root,
    env: testEnv({ NODE_PATH: path.resolve(__dirname, "../../node_modules") }),
    stdio: "inherit",
  });
  const files = [];
  const wide = [];
  for (const design of Object.keys(designs)) {
    for (const color of colors) {
      const file = resolve({ design, color }).pdf;
      files.push(file);
      if (designs[design].header) wide.push(file);
    }
  }
  const catalog = fs.readFileSync(path.join(root, "public/assets/js/appearance.js"), "utf8");
  const { versioned } = require("../../src/core/assets");
  for (const file of files) assert(catalog.includes(versioned(path.join(root, "public"), file)));
  for (const page of ["index.html", "comparar.html"]) {
    assert.match(fs.readFileSync(path.join(root, "public", page), "utf8"), /data-pdf="CV.pdf"/);
  }
  execFileSync("python3", [
    path.join(__dirname, "check_downloads.py"),
    String(entries.length),
    JSON.stringify(wide),
    ...files,
  ], { cwd: path.join(root, "public"), stdio: "inherit" });
});

test("excess A4 prose blocks downloads before the first file is written", t => {
  const root = workspace(t);
  const data = example();
  data.profile.summary = "Private summary ".repeat(30);
  data.freelanceExperience[0].description = "Private work ".repeat(30);
  compose(root, undefined, data);
  run(root, "tools/build.js", "--profile", "tests/fixtures");
  assert.throws(() => execFileSync(process.execPath, ["src/pdf/build-presentations.js"], {
    cwd: root,
    env: testEnv({ NODE_PATH: path.resolve(__dirname, "../../node_modules") }),
    stdio: "pipe",
  }), err => {
    const log = err.stderr.toString();
    assert.match(log, /profile 1 summary \d+ lines vs 3/);
    assert.match(log, /freelance 1 description \d+ lines vs 3/);
    assert.doesNotMatch(log, /Private/);
    return err.status === 1;
  });
  assert.ok(!fs.existsSync(path.join(root, "public/cv/CV.pdf")));
});
