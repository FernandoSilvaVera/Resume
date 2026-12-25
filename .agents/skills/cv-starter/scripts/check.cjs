// Run in a checkout without touching user data or existing outputs.
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { randomUUID } = require("node:crypto");

const root = path.resolve(__dirname, "../../../..");
const temp = fs.mkdtempSync(path.join(os.tmpdir(), "resume-test-"));
const source = path.join(temp, "source");
const app = path.join(temp, "app");
const marker = randomUUID();
const run = (cwd, ...args) =>
  execFileSync(process.execPath, args, {
    cwd,
    env: { ...process.env, NODE_PATH: "" },
    stdio: "inherit",
  });

function checkFiles(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    assert(!entry.isSymbolicLink(), "Unexpected export symlink");
    if (entry.isDirectory()) checkFiles(file);
    else assert(!fs.readFileSync(file).includes(marker), "Private marker in export");
  }
}

try {
  fs.mkdirSync(source);
  for (const name of ["LICENSE", "package.json", "scripts", "template", "site/assets"]) {
    fs.cpSync(path.join(root, name), path.join(source, name), {
      recursive: true,
      filter: file => {
        if (file === path.join(root, "site/assets/img")) return false;
        assert(!fs.lstatSync(file).isSymbolicLink(), "Check source symlinks");
        return true;
      },
    });
  }
  for (const name of ["profiles", "profile", "site/assets/img", "site/cv", "public"]) {
    const dir = path.join(source, name);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "test.json"), marker);
  }
  run(source, "scripts/export-starter.js");
  fs.renameSync(path.join(source, "starter"), app);
  fs.rmSync(source, { recursive: true });
  for (const name of ["profiles", "site/assets/img", "site/cv", "node_modules", ".git"]) {
    assert(!fs.existsSync(path.join(app, name)), "Unexpected starter resource " + name);
  }
  const profile = path.join(app, "profile/cv.json");
  assert.deepEqual(JSON.parse(fs.readFileSync(profile)), JSON.parse(fs.readFileSync(path.join(root, "template/example.json"))));
  const tests = fs.readdirSync(path.join(app, "scripts")).filter(n => n.endsWith(".test.js"));
  assert(tests.length > 0);
  run(app, "--test", ...tests.map(n => "scripts/" + n));
  const custom = JSON.parse(fs.readFileSync(profile));
  custom.name = "Vega Example";
  fs.writeFileSync(profile, JSON.stringify(custom));
  run(app, "scripts/build-profile.js", "--init");
  run(app, "scripts/build-profile.js");
  assert(fs.readFileSync(path.join(app, "public/index.html"), "utf8").includes(custom.name));
  assert(fs.existsSync(path.join(app, "public/comparar.html")));
  checkFiles(app);
  console.log("Standalone starter check passed.");
} finally {
  fs.rmSync(temp, { recursive: true, force: true });
}
