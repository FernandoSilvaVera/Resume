const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const { execFileSync } = require("node:child_process");
const { colors, designs, resolve } = require("../../src/core/appearance");
const { testEnv, workspace, longProfile, render } = require("../fixtures/workspace.cjs");

test("generated downloads preserve A4 pages, links, entries and one-day annotations", t => {
  const root = workspace(t);
  const profile = longProfile();
  render(root, profile, [1]);
  // Use the installed test browser without copying node_modules into the fixture.
  execFileSync(process.execPath, ["src/pdf/build-presentations.js"], {
    cwd: root,
    env: testEnv({ NODE_PATH: path.resolve(__dirname, "../../node_modules") }),
    stdio: "inherit",
  });
  const files = [];
  for (const design of Object.keys(designs)) {
    for (const color of colors) files.push(resolve({ design, color }).pdf);
  }
  for (const page of ["index.html", "comparar.html"]) {
    assert.match(fs.readFileSync(path.join(root, "public", page), "utf8"), /data-pdf="CV.pdf"/);
  }
  execFileSync("python3", [
    path.join(__dirname, "check_downloads.py"),
    String(profile.sections[0].items.length),
    ...files,
  ], { cwd: path.join(root, "public"), stdio: "inherit" });
});
