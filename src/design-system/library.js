const fs = require("node:fs");
const path = require("node:path");

const read = file => fs.readFileSync(path.join(__dirname, file), "utf8");
const files = dir => fs.readdirSync(path.join(__dirname, dir), { withFileTypes: true });
const compare = (a, b) => (a.order ?? 100) - (b.order ?? 100) || a.id.localeCompare(b.id);

function register(items, project) {
  const result = {};
  for (const item of items.sort(compare)) {
    const { id, title } = item;
    if (typeof id !== "string" || !/^[a-z][a-z0-9-]*$/.test(id) || id in result)
      throw new Error("Invalid or duplicate appearance ID: " + id);
    if (![title?.en, title?.es].every(t => typeof t === "string" && t.trim()))
      throw new Error("Missing translated title for " + id);
    result[id] = project(item);
  }
  return result;
}

const palettes = files("palettes").filter(f => f.isFile() && f.name.endsWith(".css")).map(file => {
  const source = read("palettes/" + file.name);
  const match = source.match(/^\/\* (.+) \*\/\s*(:root\s*\{[\s\S]*\})\s*$/);
  if (!match) throw new Error("Missing palette metadata or :root in " + file.name);
  return { ...JSON.parse(match[1]), css: match[2] };
});
const colorTitles = register(palettes, palette => palette.title);
const templates = files("templates").filter(f => f.isDirectory()).map(dir => {
  const folder = "templates/" + dir.name;
  // Preserve the template cascade in a single cacheable stylesheet.
  const layout = [];
  if (fs.existsSync(path.join(__dirname, folder, "settings.css"))) {
    layout.push(read(folder + "/settings.css"));
  }
  layout.push(read(folder + "/layout.css"));
  for (const part of ["content", "responsive", "continuation", "featured", "sidebar"]) {
    const file = folder + "/" + part + ".css";
    if (fs.existsSync(path.join(__dirname, file))) layout.push(read(file));
  }
  return { ...JSON.parse(read(folder + "/template.json")), layout: layout.join("\n") };
});
const designs = register(templates, ({ id, title, color, header }) => {
  if (!Object.hasOwn(colorTitles, color)) throw new Error("Unknown palette for " + id);
  return { title, color, css: id + ".css", header: header === true };
});
if (!designs.actual || !colorTitles.verde) throw new Error("Missing default design or palette");
const catalog = { designs, colorTitles };

function publishStyles(output) {
  const css = path.join(output, "assets/css");
  fs.mkdirSync(path.join(css, "designs"), { recursive: true });
  for (const { id, layout } of templates) {
    fs.writeFileSync(path.join(css, "designs", id + ".css"), layout);
  }
  const styles = palettes.map(({ id, css }) =>
    id === "verde" ? css : css.replace(":root", ':root[data-color="' + id + '"]'));
  fs.writeFileSync(path.join(css, "colors.css"), styles.join("\n\n") + "\n");
  // Preserve the cascade and public font URLs when assembling the shared stylesheet.
  const components = ["base", "sidebar", "identity", "experience", "skills", "education", "calendar", "responsive"];
  fs.writeFileSync(path.join(css, "profile.css"),
    components.map(name => read("components/" + name + ".css")).join(""));
}

function publishCatalog(output, downloads) {
  const { versioned } = require("../core/assets");
  const browser = structuredClone(catalog);
  for (const design of Object.values(browser.designs)) {
    design.css = versioned(path.join(output, "assets/css/designs"), design.css);
  }
  browser.downloads = Object.fromEntries(downloads.map(name => [name, versioned(output, name)]));
  fs.writeFileSync(path.join(output, "assets/js/appearance.js"),
    "window.CVLibrary = " + JSON.stringify(browser) + ";\n" + read("../core/appearance.js"));
}

module.exports = { catalog, publishStyles, publishCatalog };
