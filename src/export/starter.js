// The portable distribution only receives the files needed to build a local CV.
const fs = require("node:fs");
const path = require("node:path");
const { resources } = require("../../tools/build");
const root = path.resolve(__dirname, "../..");
const folder = path.join(root, "starter");
if (fs.existsSync(folder)) throw new Error("Move the existing starter directory before exporting again.");
const files = [
  "LICENSE", "examples/profile.json", "tools/serve.js", "tools/build.js",
  "src/web/resume/profile.html", "src/web/preview/comparar.html",
  "src/catalog/icons.json", "src/catalog/technologies.json", "src/catalog/sectors.json",
  "src/catalog/labels.js", "src/catalog/labels.test.js", "src/core/appearance.test.js", "src/core/profile.schema.json",
  "src/renderer/render.js", "src/renderer/labels.json", "src/renderer/profile.test.js", "src/renderer/calendar.js",
  "src/pdf/build-presentations.js", "src/pdf/pdf-calendar.py",
  ...Object.keys(resources)
];
for (const file of files) fs.cpSync(path.join(root, file), path.join(folder, file), { recursive: true });

const { scripts } = require("../../package.json");
const selected = Object.fromEntries(
  ["cv:init", "build", "start", "serve", "test", "pdf"].map(name => [name, scripts[name]])
);
fs.writeFileSync(path.join(folder, "package.json"),
  JSON.stringify({ name: "my-cv", private: true, scripts: selected }, null, 2) + "\n");
fs.copyFileSync(path.join(root, "docs/development/setup.md"), path.join(folder, "README.md"));
fs.mkdirSync(path.join(folder, "profiles/local"), { recursive: true });
fs.copyFileSync(path.join(root, "examples/profile.json"), path.join(folder, "profiles/local/cv.json"));
fs.writeFileSync(path.join(folder, ".gitignore"), "node_modules/\npublic/\nprofiles/local/\nprofile/\n");
console.log("Starter ready. Edit starter/profiles/local/cv.json.");
