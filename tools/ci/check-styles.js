// Compare in memory so local verification never overwrites an uncommitted edit.
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const root = path.resolve(__dirname, "../..");
const cli = require.resolve("@tailwindcss/cli/package.json");
const binary = path.resolve(path.dirname(cli), require(cli).bin.tailwindcss);
const actual = execFileSync(process.execPath, [
  binary, "-i", "src/design-system/preview.css", "--minify",
], { cwd: root, encoding: "utf8" });
const expected = fs.readFileSync(path.join(root, "src/design-system/preview.min.css"), "utf8");
if (actual.trimEnd() !== expected.trimEnd()) {
  throw new Error("Preview CSS is stale. Run npm run styles and commit the output.");
}
console.log("Preview CSS matches the source.");
