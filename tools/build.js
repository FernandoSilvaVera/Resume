const fs = require("node:fs");
const path = require("node:path");
const { designs, colors, resolve } = require("../src/core/appearance");
const { render } = require("../src/renderer/render");
const root = path.resolve(__dirname, "..");
const site = path.join(root, "site");
const { select, readData, load, local } = require("../src/sources/profile");
const example = path.join(root, "profiles/example/cv.json");

function writeSchema() {
  const { schema } = require("../src/core/profile");
  fs.writeFileSync(path.join(local, "schema.json"), JSON.stringify(schema, null, 2) + "\n");
}

function init(quiet = false) {
  fs.mkdirSync(local, { recursive: true });
  const file = path.join(local, "cv.json");
  if (!fs.existsSync(file)) {
    if (fs.existsSync(path.join(root, "profile/cv.json"))) {
      throw new Error("Move your cv.json and assets from profile/ to profiles/local/ before initializing.");
    }
    fs.copyFileSync(example, file, fs.constants.COPYFILE_EXCL);
  }
  writeSchema();
  if (!quiet) console.log("Edit " + path.relative(root, file) + " then run npm run build");
}

const resources = {
  "src/web/preview/preview.js": "assets/js/preview.js",
  "src/design-system/preview.min.css": "assets/css/preview.css",
  "src/design-system/tokens/tokens.css": "assets/css/tokens.css",
  "src/design-system/print/print.css": "assets/css/print.css",
  "src/design-system/fonts": "assets/fonts",
  "src/web/resume/contributions.js": "assets/js/contributions.js",
  "src/web/resume/pagination.js": "assets/js/pagination.js",
};

function parse(folder, file) {
  try {
    return JSON.parse(readData(folder, file));
  } catch (error) {
    throw new Error(file + ": " + error.message);
  }
}

function renderProfile(profile, folder = local, owner = false, pdf = "", activity) {
  require("../src/core/profile").validate(profile);
  const contributions = activity ?? (profile.calendar ? parse(folder, profile.calendar) : null);
  const image = (file) => {
    const ext = path.extname(file).toLowerCase();
    const type = { ".png": "png", ".jpg": "jpeg", ".jpeg": "jpeg", ".webp": "webp", ".svg": "svg+xml" }[
      ext
    ];
    if (!type) throw new Error("Invalid image format");
    if (owner && fs.existsSync(path.join(folder, "static", file))) {
      if (
        !/^assets\/img\/[a-zA-Z0-9._/-]+$/.test(file) ||
        file.includes("..") ||
        !fs.existsSync(path.join(folder, "static", file))
      )
        throw new Error("Invalid image " + file);
      return file;
    }
    const name = fs.existsSync(path.resolve(folder, file)) ? file : path.join("static", file);
    return "data:image/" + type + ";base64," + readData(folder, name).toString("base64");
  };
  return render(profile, { image, contributions, pdf });
}

function publishAssets(output = path.join(root, "public")) {
  for (const [source, target] of Object.entries(resources)) {
    fs.cpSync(path.join(root, source), path.join(output, target), { recursive: true });
  }
  require("../src/design-system/library").publishStyles(output);
}

function downloadFiles(output, filename = "CV.pdf") {
  const downloads = new Set();
  for (const design of Object.keys(designs)) {
    for (const color of colors) {
      const { pdf } = resolve({ design, color }, { pdf: filename });
      downloads.add(path.join(output, pdf));
    }
  }
  return downloads;
}

// Keep the source marker outside the published tree. Never delete unrelated output.
function checkDestination(folder, { record = false } = {}) {
  const marker = path.join(root, ".site-source");
  const source = fs.realpathSync(folder);
  if (fs.existsSync(site) && fs.readdirSync(site).length &&
      (!fs.existsSync(marker) || fs.readFileSync(marker, "utf8") !== source)) {
    throw new Error("Move the existing site/ to a backup before switching release profiles.");
  }
  if (record) fs.writeFileSync(marker, source);
}

function build(owner = false, checkOnly = false) {
  const { folder, file } = select({ owner });
  const output = owner ? site : path.join(root, "public");
  if (folder === local && file === "cv.json" && !fs.existsSync(path.join(folder, file))) init();
  const { profile, activity } = load({ folder, file });
  if (owner && !profile.pdf) profile.pdf = "CV.pdf";
  const downloads = downloadFiles(output, owner ? profile.pdf : "CV.pdf");
  const available = owner && [...downloads].every(file => fs.existsSync(file));
  const page = renderProfile(profile, folder, owner, available ? profile.pdf : "", activity);
  if (!owner && folder === local) writeSchema();
  if (checkOnly) return console.log("Profile validated.");
  if (owner) checkDestination(folder, { record: true });
  fs.mkdirSync(output, { recursive: true });
  if (owner) {
    // Preserve downloads when rebuilding static resources after a PDF run.
    const assets = path.join(folder, "static");
    if (fs.existsSync(assets)) fs.cpSync(assets, site, {
      recursive: true,
      filter: (_, dest) => !downloads.has(dest) || !fs.existsSync(dest),
    });
    if (!fs.existsSync(path.join(assets, "favicon.svg"))) {
      fs.writeFileSync(path.join(site, "favicon.svg"), page.favicon);
    }
    const versions = path.join(folder, "versions.html");
    if (fs.existsSync(versions)) {
      fs.mkdirSync(path.join(site, "cv"), { recursive: true });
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
  publishAssets(output);
  fs.writeFileSync(path.join(output, "index.html"), page.html);
  fs.writeFileSync(path.join(output, "comparar.html"), page.comparator);
  console.log("Generated " + path.relative(root, output) + "/index.html");
}

if (require.main === module) {
  try {
    if (process.argv.includes("--init")) init();
    else build(process.argv.includes("--owner"), process.argv.includes("--validate"));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
module.exports = { checkDestination, resources, build, renderProfile, local, readData, init, publishAssets, downloadFiles };
