const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { directory } = require("../../src/discovery/markdown");
const { publicLinks } = require("../../src/discovery/urls");

const { verifyApache } = require("../../src/discovery/http");

function checkDiscovery(site, { source, profile, markdown }, downloads) {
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
  verifyApache(site, !!index && source.apacheDiscovery === true, downloads);
  return links;
}

module.exports = { checkDiscovery };
