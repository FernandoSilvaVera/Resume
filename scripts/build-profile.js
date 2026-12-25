const fs = require("node:fs");
const path = require("node:path");
const { designs, colors, resolve } = require("../site/assets/js/appearance");
const { render } = require("./render-profile");
const root = path.resolve(__dirname, "..");
const site = path.join(root, "site");
const local = path.join(root, "profile");
const example = path.join(root, "template/example.json");

function init() {
  fs.mkdirSync(local, { recursive: true });
  const file = path.join(local, "cv.json");
  if (!fs.existsSync(file)) fs.copyFileSync(example, file, fs.constants.COPYFILE_EXCL);
  console.log("Edita profile/cv.json y ejecuta npm run build");
}

function readData(folder, file) {
  // Aceptar únicamente archivos del directorio del perfil seleccionado.
  const source = fs.realpathSync(path.resolve(folder, file));
  if (!source.startsWith(fs.realpathSync(folder) + path.sep))
    throw new Error("Archivo fuera del perfil");
  return fs.readFileSync(source);
}

const resources = [
  "assets/css/profile.css",
  "assets/css/colors.css",
  "assets/css/designs",
  "assets/fonts",
  "assets/js/appearance.js",
  "assets/js/contributions.js",
  "assets/js/pagination.js",
];

function build(owner = false) {
  const folder = owner ? path.join(root, "profiles") : local;
  const output = owner ? site : path.join(root, "public");
  const file = owner ? require("../package.json").siteProfile : "cv.json";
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
        !fs.existsSync(path.join(site, file))
      )
        throw new Error("Imagen no válida " + file);
      return file;
    }
    return "data:image/" + type + ";base64," + readData(folder, file).toString("base64");
  };
  const page = render(profile, { image, contributions, pdf: owner ? profile.pdf : "" });
  fs.mkdirSync(output, { recursive: true });
  if (!owner) {
    // Impedir que la publicación de un perfil nuevo incluya los PDF del anterior.
    for (const design of Object.keys(designs)) {
      for (const color of colors) {
        const { pdf } = resolve({ design, color });
        fs.rmSync(path.join(output, pdf), { force: true });
      }
    }
    for (const entry of resources)
      fs.cpSync(path.join(site, entry), path.join(output, entry), { recursive: true });
    fs.writeFileSync(path.join(output, "favicon.svg"), page.favicon);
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
