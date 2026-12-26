// Run after pdf:site in a clean release workspace.
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");

const root = path.resolve(__dirname, "../..");
const { select, load } = require("../../src/sources/profile");
const { checkDestination, downloadFiles } = require("../build");
const input = select();
checkDestination(input.folder);
const composition = load(input);
const { profile, activity } = composition;
profile.pdf ||= "CV.pdf";
const site = path.join(root, "site");
const downloads = downloadFiles(profile.pdf);
const links = require("./check-discovery").checkDiscovery(site, composition, downloads);
assert.equal(new Set(downloads).size, downloads.length, "Duplicate PDF path");
for (const page of ["index.html", "comparar.html"]) {
  const html = fs.readFileSync(path.join(site, page), "utf8");
  assert(html.includes('data-pdf="' + profile.pdf + '"'), "Downloads disabled in " + page);
  for (const [, url] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    if (/^(?:[a-z]+:|#)/i.test(url)) continue;
    const target = path.resolve(site, path.dirname(page), url.split(/[?#]/)[0]);
    assert(target === site || target.startsWith(site + path.sep), "Path outside site");
    assert(fs.existsSync(target), "Missing local resource in " + page + ": " + url);
  }
}
execFileSync("python3", [
  "-B", path.join(__dirname, "check_site.py"), String(activity?.counts.length ?? 0),
  links.markdown?.href ?? "", ...downloads,
], { cwd: site, stdio: "inherit" });
