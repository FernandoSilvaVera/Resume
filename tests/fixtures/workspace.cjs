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
  for (const name of [".env.example", "LICENSE", ".vscode/settings.json", "package.json", "tools", "src", "profiles/example", "profiles/template", "docs/development/setup.md"]) {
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

function longProfile() {
  const profile = structuredClone(require("../../profiles/example/cv.json"));
  const entries = profile.sections[0].items;
  profile.sections[0].items = Array.from({ length: 25 }, (_, i) => ({
    ...entries[0], id: "job-" + i, title: "Test entry " + i,
  }));
  return profile;
}

function render(root, profile, counts) {
  const dir = path.join(root, "profiles/local");
  fs.mkdirSync(dir, { recursive: true });
  const input = { ...profile };
  if (counts) {
    input.calendar = "activity.json";
    fs.writeFileSync(path.join(dir, input.calendar), JSON.stringify({ start: "2025-01-05", counts }));
  }
  fs.writeFileSync(path.join(dir, "cv.json"), JSON.stringify(input));
  run(root, "tools/build.js");
}

module.exports = { testEnv, workspace, run, longProfile, render };
