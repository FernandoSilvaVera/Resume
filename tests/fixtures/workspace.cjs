const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const { execFileSync } = require("node:child_process");
const assert = require("node:assert/strict");

const repo = path.resolve(__dirname, "../..");

// Build only from an explicit source set. Keep personal profiles and outputs out.
function workspace(t) {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), "resume-test-"));
  t.after(() => fs.rmSync(temp, { recursive: true, force: true }));
  const root = path.join(temp, "source");
  for (const name of [".env.example", "LICENSE", "package.json", "tools", "src", "tests/fixtures/CV.md", ".agents/skills/cv-create/assets/template"]) {
    fs.cpSync(path.join(repo, name), path.join(root, name), {
      recursive: true,
      filter(file) {
        assert(!fs.lstatSync(file).isSymbolicLink(), "Unexpected source symlink");
        return true;
      },
    });
  }
  return root;
}

function testEnv(overrides) {
  const env = { ...process.env, ...overrides };
  for (const key of ["RESUME_LOCAL_PATH", "RESUME_REPOSITORY", "RESUME_REF"]) delete env[key];
  return env;
}

function run(cwd, ...args) {
  return execFileSync(process.execPath, args, {
    cwd, env: testEnv({ NODE_PATH: "" }), encoding: "utf8",
  });
}

function example() {
  return require("../../src/sources/profile").load({ folder: path.join(repo, "tests/fixtures"), file: "CV.md" }).profile;
}

function buildLongProfile(root, counts) {
  const dir = path.resolve(root, "../long-profile");
  fs.mkdirSync(dir, { recursive: true });
  const ids = Array.from({ length: 25 }, (_, i) => "job-" + i);
  const lines = [
    "# Alex Rivera", "- role: Developer", "- locale: en",
    "## Experience", "- title: Work experience",
    ...ids.flatMap((id, i) => [
      "", "### Test entry " + i, "- id: " + id, "- company: Atlas Example",
      "- dates: 2020 – 2023", "- tech: javascript, react, sql",
      "Combined bookings and customer registration in a mobile-friendly web application.",
    ]),
    "", "## Projects", "- title: Personal projects", "### Accessible routes",
    "- url: https://example.org/", "A community map of step-free routes.",
  ];
  if (counts) lines.push("", "## Contributions", "```json",
    JSON.stringify({ start: "2025-01-05", counts }), "```");
  fs.writeFileSync(path.join(dir, "CV.md"), lines.join("\n"));
  run(root, "tools/build.js", "--profile", dir);
  return ids;
}

module.exports = { testEnv, workspace, run, example, buildLongProfile };
