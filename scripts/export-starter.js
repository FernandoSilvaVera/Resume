// Exportación por lista de inclusión. No copia los perfiles, el sitio publicado ni el historial.
const fs = require("node:fs");
const path = require("node:path");
const { resources } = require("./build-profile");
const root = path.resolve(__dirname, "..");
const folder = path.join(root, "starter");
if (fs.existsSync(folder))
  throw new Error("Ya existe starter/. Conserva o mueve esa carpeta antes de exportar de nuevo.");
const files = [
  "LICENSE",
  "template",
  "scripts/serve.js",
  "scripts/build-profile.js",
  "scripts/render-profile.js",
  "scripts/calendar.js",
  "scripts/build-technologies.js",
  "scripts/build-presentations.js",
  "scripts/technologies.json",
  "scripts/sectors.json",
  "scripts/pdf-calendar.py",
  "scripts/appearance.test.js",
  "scripts/profile.test.js",
  ...resources.map((name) => "site/" + name),
];
for (const file of files) fs.cpSync(path.join(root, file), path.join(folder, file), { recursive: true });
const { scripts } = require("../package.json");
const selected = Object.fromEntries(
  ["cv:init", "build", "start", "serve", "test", "pdf"].map((name) => [name, scripts[name]]),
);
fs.writeFileSync(
  path.join(folder, "package.json"),
  JSON.stringify({ name: "mi-cv", private: true, scripts: selected }, null, 2) + "\n",
);
fs.copyFileSync(path.join(root, "template/README.md"), path.join(folder, "README.md"));
fs.mkdirSync(path.join(folder, "profile"));
fs.copyFileSync(path.join(root, "template/example.json"), path.join(folder, "profile/cv.json"));
fs.writeFileSync(path.join(folder, ".gitignore"), "node_modules/\npublic/\nprofile/\n");
console.log("Plantilla lista en starter/. Edita starter/profile/cv.json.");
