const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");

function versioned(folder, name) {
  const bytes = fs.readFileSync(path.join(folder, name));
  return name + "?v=" + createHash("sha256").update(bytes).digest("hex").slice(0, 12);
}

// Match generated local URLs only. Leave navigation, external links and custom queries intact.
function versionLinks(folder, html) {
  return html.replace(
    /(\s(?:href|src)=")((?:[\w-]+\/)*[\w.-]+\.(?:css|js|pdf))(?:\?v=[0-9a-f]{12})?"/g,
    (_, prefix, name) => prefix + versioned(folder, name) + '"',
  );
}

module.exports = { versioned, versionLinks };
