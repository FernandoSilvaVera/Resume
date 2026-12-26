const companies = require("../../catalog/companies.json");
const projects = require("../../catalog/projects.json");
const sigils = require("../../catalog/sigils.json");
const { icon } = require("./icons");

const normalize = name => name.trim().replace(/\s+/g, " ").toLowerCase();
function index(catalog) {
  const names = new Map();
  for (const entry of Object.values(catalog)) {
    if (!Object.hasOwn(sigils, entry.sigil)) throw new Error("Unknown entry symbol: " + entry.sigil);
    for (const name of entry.names) {
      const key = normalize(name);
      if (names.has(key)) throw new Error("Duplicate entry alias: " + name);
      names.set(key, sigils[entry.sigil]);
    }
  }
  return names;
}
const companySymbols = index(companies);
const projectSymbols = index(projects);

// Artwork is owned by Resume. Legacy profile logo/initials fields never reach it.
function entrySymbol(item, kind) {
  if (item.company) return companySymbols.get(normalize(item.company)) || icon("experience");
  if (kind === "projects") return projectSymbols.get(normalize(item.title)) || icon("projects");
  return "";
}

module.exports = { entrySymbol };
