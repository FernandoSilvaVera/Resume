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
  // Restrict reads to the selected profile directory.
  const source = fs.realpathSync(path.resolve(folder, file));
  if (!source.startsWith(fs.realpathSync(folder) + path.sep))
    throw new Error("File outside profile directory");
  return fs.readFileSync(source);
}

const resources = {
  "src/web/preview/preview.js": "assets/js/preview.js",
  "src/design-system/preview.min.css": "assets/css/preview.css",
  "src/design-system/tokens.css": "assets/css/tokens.css",
  "src/design-system/print.css": "assets/css/print.css",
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
    if (!type) throw new Error("Invalid image format");
    if (owner) {
      if (
        !/^assets\/img\/[a-zA-Z0-9._/-]+$/.test(file) ||
        file.includes("..") ||
        !fs.existsSync(path.join(folder, "static", file))
      )
        throw new Error("Invalid image " + file);
      return file;
    }
    return "data:image/" + type + ";base64," + readData(folder, file).toString("base64");
  };
  const downloads = new Set();
  for (const design of Object.keys(designs)) {
    for (const color of colors) {
      const { pdf } = resolve({ design, color }, { pdf: owner ? profile.pdf : "CV.pdf" });
      downloads.add(path.join(output, pdf));
    }
  }
  const available = owner && [...downloads].every(file => fs.existsSync(file));
  const page = render(profile, { image, contributions, pdf: available ? profile.pdf : "" });
  fs.mkdirSync(output, { recursive: true });
  if (owner) {
    // Preserve downloads when rebuilding static resources after a PDF run.
    fs.cpSync(path.join(folder, "static"), site, {
      recursive: true,
      filter: (_, dest) => !downloads.has(dest) || !fs.existsSync(dest),
    });
    const versions = path.join(folder, "versions.html");
    if (fs.existsSync(versions)) {
      const link = available
        ? `href="${profile.pdf}?v=20261225-25" download>Descargar CV en PDF`
        : 'href="../">Ver CV';
      fs.writeFileSync(path.join(site, "cv/index.html"),
        fs.readFileSync(versions, "utf8").replace("{{primaryDownload}}", link));
    }
  } else {
    for (const file of downloads) fs.rmSync(file, { force: true });
    fs.writeFileSync(path.join(output, "favicon.svg"), page.favicon);
  }
  for (const [source, target] of Object.entries(resources)) {
    fs.cpSync(path.join(root, source), path.join(output, target), { recursive: true });
  }
  fs.writeFileSync(path.join(output, "index.html"), page.html);
  fs.writeFileSync(path.join(output, "comparar.html"), page.comparator);
  console.log("Generated " + path.relative(root, output) + "/index.html");
}

if (require.main === module) {
  if (process.argv.includes("--init")) init();
  else build(process.argv.includes("--owner"));
}
module.exports = { resources, build };
