// The portable distribution only receives the files needed to build a local CV.
const fs = require("node:fs");
const path = require("node:path");
const { resources } = require("../../tools/build");
const root = path.resolve(__dirname, "../..");
const folder = path.join(root, "starter");
if (fs.existsSync(folder)) throw new Error("Move the existing starter directory before exporting again.");
const files = [
  "LICENSE", ".vscode/settings.json", "src/core/profile.js", "src/core/profile.test.js", "profiles/example/cv.json", "profiles/example/CV.md", "tools/serve.js", "tools/build.js",
  "profiles/template/CV.md", "profiles/template/AGENTS.md", "profiles/template/.gitignore", ".env.example", "tools/editor.js", "src/web/editor",
  "src/web/resume/profile.html", "src/web/preview/comparar.html",
  "src/catalog/icons.json", "src/catalog/technologies.json", "src/catalog/sectors.json",
  "src/catalog/labels.js", "src/catalog/labels.test.js", "src/core/appearance.test.js", "src/core/profile.schema.json",
  "src/renderer/render.js", "src/renderer/labels.json", "src/renderer/profile.test.js", "src/renderer/calendar.js",
  "src/pdf/build-presentations.js", "src/pdf/pdf-calendar.py",
  "src/sources", "src/markdown", "src/core/appearance.js", "src/design-system/library.js", "src/design-system/components",
  "src/design-system/templates", "src/design-system/palettes",
  ...Object.keys(resources)
];
for (const file of files) fs.cpSync(path.join(root, file), path.join(folder, file), { recursive: true });

const { scripts } = require("../../package.json");
const selected = Object.fromEntries(
  ["cv:init", "cv:validate", "editor", "build", "start", "serve", "test", "pdf"].map(name => [name, scripts[name]])
);
fs.writeFileSync(path.join(folder, "package.json"),
  JSON.stringify({ name: "my-cv", private: true, scripts: selected }, null, 2) + "\n");
fs.copyFileSync(path.join(root, "docs/development/setup.md"), path.join(folder, "README.md"));
require("node:child_process").execFileSync(process.execPath, ["tools/build.js", "--init"], { cwd: folder });
fs.writeFileSync(path.join(folder, ".gitignore"), "node_modules/\npublic/\nprofiles/local/\n.env\n");
console.log("Starter ready. Edit starter/profiles/local/cv.json.");
