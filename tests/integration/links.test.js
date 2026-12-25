const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const assert = require("node:assert/strict");

test("local documentation and skill links resolve", () => {
  const root = path.resolve(__dirname, "../..");
  const files = ["AGENTS.md", "README.md"];
  for (const dir of ["docs", ".agents", "src", "tools", "tests"]) {
    for (const file of fs.readdirSync(path.join(root, dir), {recursive: true})) {
      if (dir === ".agents" && file === "preferences.local.md") continue;
      if (file.endsWith(".md")) files.push(path.join(dir, file));
    }
  }
  for (const file of files) {
    const source = path.join(root, file);
    const text = fs.readFileSync(source, "utf8");
    for (const [, target] of text.matchAll(/\]\(([^)]+)\)/g)) {
      if (/^(https?:|#|mailto:)/.test(target)) continue;
      assert(fs.existsSync(path.resolve(path.dirname(source), target.split("#")[0])), file + " → " + target);
    }
  }
});
