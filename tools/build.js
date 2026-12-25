const fs = require("node:fs");
const path = require("node:path");
const { designs, colors, resolve } = require("../src/core/appearance");
const { render } = require("../src/renderer/render");
const { versionLinks } = require("../src/core/assets");
const root = path.resolve(__dirname, "..");
const site = path.join(root, "site");
const { select, readImage, load } = require("../src/sources/profile");

const { directory, publishMarkdown } = require("../src/discovery/markdown");
const { publicLinks } = require("../src/discovery/urls");
const { publishApache } = require("../src/discovery/http");

const resources = {
  "src/web/preview/preview.js": "assets/js/preview.js",
  "src/design-system/preview.min.css": "assets/css/preview.css",
  "src/design-system/tokens/tokens.css": "assets/css/tokens.css",
  "src/design-system/print/print.css": "assets/css/print.css",
  "src/design-system/fonts": "assets/fonts",
  "src/web/resume/contributions.js": "assets/js/contributions.js",
  "src/web/resume/pagination.js": "assets/js/pagination.js",
};

function renderProfile({ profile, activity, source }, folder, pdf) {
  const image = file => {
    const bytes = readImage(folder, file);
    const ext = path.extname(file).toLowerCase().slice(1);
    const type = { jpg: "jpeg", svg: "svg+xml" }[ext] || ext;
    return "data:image/" + type + ";base64," + bytes.toString("base64");
  };
  const { publicMarkdownUrl, publicSiteUrl, publishMarkdown, publicProfiles, publicRepositoryUrl } = source;
  const page = render(profile, {
    image, contributions: activity, pdf, publicMarkdownUrl, publicSiteUrl, publishMarkdown, publicProfiles, publicRepositoryUrl,
  });
  const icon = "images/favicon.svg";
  if (fs.existsSync(path.join(folder, icon))) page.favicon = readImage(folder, icon);
  return page;
}

function publishAssets(output) {
  for (const [source, target] of Object.entries(resources)) {
    fs.cpSync(path.join(root, source), path.join(output, target), { recursive: true });
  }
  require("../src/design-system/library").publishStyles(output);
}

function publishPages(output, page, downloads = []) {
  require("../src/design-system/library").publishCatalog(output, downloads);
  fs.writeFileSync(path.join(output, "index.html"), versionLinks(output, page.html));
  fs.writeFileSync(path.join(output, "comparar.html"), versionLinks(output, page.comparator));
}

function downloadFiles(filename) {
  const downloads = [];
  for (const design of Object.keys(designs)) {
    for (const color of colors) {
      const { pdf } = resolve({ design, color }, { pdf: filename });
      downloads.push(pdf);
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

function checkSeparation(folder, file, output) {
  const source = fs.realpathSync(folder);
  const target = fs.existsSync(output) ? fs.realpathSync(output) : output;
  const inside = (parent, child) => child === parent || child.startsWith(parent + path.sep);
  if (inside(target, source) || inside(source, target) ||
      inside(target, fs.realpathSync(path.join(folder, file)))) {
    throw new Error("Profile and generated output must not overlap.");
  }
}

function build(owner = false, checkOnly = false) {
  const { folder, file } = select();
  const output = owner ? site : path.join(root, "public");
  checkSeparation(folder, file, output);
  const composition = load({ folder, file });
  const { profile } = composition;
  if (owner && !profile.pdf) profile.pdf = "CV.pdf";
  const names = downloadFiles(owner ? profile.pdf : "CV.pdf");
  const downloads = names.map(name => path.join(output, name));
  const available = owner && downloads.every(file => fs.existsSync(file));
  const page = renderProfile(composition, folder, available ? profile.pdf : "");
  const index = directory(profile, publicLinks(composition.source), composition.source.publicSections);
  if (checkOnly) return console.log("Profile validated.");
  if (owner) checkDestination(folder, { record: true });
  fs.mkdirSync(output, { recursive: true });
  if (!owner) {
    for (const file of downloads) fs.rmSync(file, { force: true });
  }
  fs.writeFileSync(path.join(output, "favicon.svg"), page.favicon);
  if (owner) publishApache(output, !!index && composition.source.apacheDiscovery === true, names);
  publishMarkdown(output, composition.markdown, index);
  publishAssets(output);
  publishPages(output, page, available ? names : []);
  console.log("Generated " + path.relative(root, output) + "/index.html");
}

if (require.main === module) {
  try {
    build(process.argv.includes("--owner"), process.argv.includes("--validate"));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
module.exports = { checkDestination, build, publishPages, downloadFiles };
