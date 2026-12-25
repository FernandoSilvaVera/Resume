const fs = require("node:fs");
const path = require("node:path");
const { designs, colors, resolve } = require("../src/core/appearance");
const { render } = require("../src/renderer/render");
const root = path.resolve(__dirname, "..");
const site = path.join(root, "site");
// Keep existing local edits readable during the directory migration.
const current = path.join(root, "profiles/local");
const previous = path.join(root, "profile");
const local = !fs.existsSync(path.join(current, "cv.json")) && fs.existsSync(path.join(previous, "cv.json"))
  ? previous : current;
const example = path.join(root, "examples/profile.json");

function init() {
  fs.mkdirSync(local, { recursive: true });
  const file = path.join(local, "cv.json");
  if (!fs.existsSync(file)) fs.copyFileSync(example, file, fs.constants.COPYFILE_EXCL);
  console.log("Edit " + path.relative(root, file) + " then run npm run build");
}

function readData(folder, file) {
  // Aceptar únicamente archivos del directorio del perfil seleccionado.
  const source = fs.realpathSync(path.resolve(folder, file));
  if (!source.startsWith(fs.realpathSync(folder) + path.sep))
    throw new Error("Archivo fuera del perfil");
  return fs.readFileSync(source);
}

const resources = {
  "src/design-system/profile.css": "assets/css/profile.css",
  "src/design-system/colors.css": "assets/css/colors.css",
  "src/design-system/designs": "assets/css/designs",
  "src/design-system/fonts": "assets/fonts",
  "src/core/appearance.js": "assets/js/appearance.js",
  "src/web/resume/contributions.js": "assets/js/contributions.js",
  "src/web/resume/pagination.js": "assets/js/pagination.js",
};

function build(owner = false) {
  const profilePath = owner ? path.join(root, "profiles", require("../package.json").siteProfile)
    : path.join(local, "cv.json");
  const folder = path.dirname(profilePath);
  const output = owner ? site : path.join(root, "public");
  const file = path.basename(profilePath);
  if (!owner && !fs.existsSync(path.join(folder, file))) init();
  const profile = JSON.parse(readData(folder, file));
  const contributions = profile.calendar ? JSON.parse(readData(folder, profile.calendar)) : null;
  const image = (file) => {
    const ext = path.extname(file).toLowerCase();
    const type = { ".png": "png", ".jpg": "jpeg", ".jpeg": "jpeg", ".webp": "webp", ".svg": "svg+xml" }[
      ext
    ];
    if (!type) throw new Error("Formato de imagen incorrecto");
    if (owner) {
      if (
        !/^assets\/img\/[a-zA-Z0-9._/-]+$/.test(file) ||
        file.includes("..") ||
        !fs.existsSync(path.join(folder, "static", file))
      )
        throw new Error("Imagen no válida " + file);
      return file;
    }
    return "data:image/" + type + ";base64," + readData(folder, file).toString("base64");
  };
  const page = render(profile, { image, contributions, pdf: owner ? profile.pdf : "" });
  fs.mkdirSync(output, { recursive: true });
  if (owner) {
    fs.cpSync(path.join(folder, "static"), site, { recursive: true });
  } else {
    // Impedir que la publicación de un perfil nuevo incluya los PDF del anterior.
    for (const design of Object.keys(designs)) {
      for (const color of colors) {
        const { pdf } = resolve({ design, color });
        fs.rmSync(path.join(output, pdf), { force: true });
      }
    }
    fs.writeFileSync(path.join(output, "favicon.svg"), page.favicon);
  }
  for (const [source, target] of Object.entries(resources)) {
    fs.cpSync(path.join(root, source), path.join(output, target), { recursive: true });
  }
  fs.writeFileSync(path.join(output, "index.html"), page.html);
  fs.writeFileSync(path.join(output, "comparar.html"), page.comparator);
  console.log("Generado " + path.relative(root, output) + "/index.html");
}

if (require.main === module) {
  if (process.argv.includes("--init")) init();
  else build(process.argv.includes("--owner"));
}
module.exports = { resources, build };
