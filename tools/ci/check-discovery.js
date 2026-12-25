const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { directory } = require("../../src/discovery/markdown");
const { publicLinks } = require("../../src/discovery/urls");

function checkDiscovery(site, { source, profile, markdown }) {
  const links = publicLinks(source);
  const index = directory(profile, links, source.publicSections);
  for (const name of ["CV.md", "index.md", "llms.txt"]) {
    const file = path.join(site, name);
    if (!index) {
      assert(!fs.existsSync(file), "Unexpected public file " + name);
      continue;
    }
    assert(fs.lstatSync(file).isFile(), "Expected a regular file for " + name);
    const expected = name === "llms.txt" ? Buffer.from(index) : markdown;
    assert(fs.readFileSync(file).equals(expected), "Stale public file " + name);
  }
  if (index && source.apacheDiscovery === true)
    assert(fs.lstatSync(path.join(site, ".htaccess")).isFile(), "Missing Apache configuration");
  return links;
}

module.exports = { checkDiscovery };
