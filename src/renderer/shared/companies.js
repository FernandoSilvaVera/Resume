const fs = require("node:fs");
const path = require("node:path");
const companies = require("../../catalog/companies.json");

const normalize = name => name.trim().replace(/\s+/g, " ").toLowerCase();
const marks = new Map();
for (const entry of Object.values(companies)) {
  const mime = entry.mark.endsWith(".svg") ? "svg+xml" : "png";
  const bytes = fs.readFileSync(path.join(__dirname, "../../catalog/companies", entry.mark));
  const source = "data:image/" + mime + ";base64," + bytes.toString("base64");
  for (const name of entry.names) {
    const key = normalize(name);
    if (marks.has(key)) throw new Error("Duplicate company alias: " + name);
    marks.set(key, source);
  }
}

// Match only curated names. Never infer a company from a project title.
function companyMark(name) {
  return typeof name === "string" ? marks.get(normalize(name)) || "" : "";
}

function organizationLogo(item, image) {
  const source = item.logo ? image(item.logo) : companyMark(item.institution || item.company);
  return source ? `<img src="${source}" width="18" height="18" alt="" />` : "";
}

module.exports = { companyMark, organizationLogo };
