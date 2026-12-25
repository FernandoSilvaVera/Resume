// Run after pdf:site in a clean release workspace.
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { colors, designs, resolve } = require("../../src/core/appearance");

const root = path.resolve(__dirname, "../..");
const { select, load } = require("../../src/sources/profile");
const { checkDestination } = require("../build");
const input = select({ owner: true });
checkDestination(input.folder);
const { profile, activity: embedded } = load(input);
profile.pdf ||= "CV.pdf";
const activity = embedded ?? (profile.calendar ? require(path.join(input.folder, profile.calendar)) : null);
const site = path.join(root, "site");
const downloads = [];
for (const design of Object.keys(designs)) {
  for (const color of colors) downloads.push(resolve({ design, color }, profile).pdf);
}
assert.equal(new Set(downloads).size, downloads.length, "Duplicate PDF path");
const pages = ["index.html", "comparar.html"];
if (fs.existsSync(path.join(input.folder, "versions.html"))) pages.push("cv/index.html");
for (const page of pages) {
  const html = fs.readFileSync(path.join(site, page), "utf8");
  if (page !== "cv/index.html") {
    assert(html.includes('data-pdf="' + profile.pdf + '"'), "Downloads disabled in " + page);
  } else {
    assert(html.includes('href="' + profile.pdf), "Default download missing");
  }
  for (const [, url] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    if (/^(?:[a-z]+:|#)/i.test(url)) continue;
    const target = path.resolve(site, path.dirname(page), url.split(/[?#]/)[0]);
    assert(target === site || target.startsWith(site + path.sep), "Path outside site");
    assert(fs.existsSync(target), "Missing local resource in " + page + ": " + url);
  }
}
execFileSync("python3", [
  path.join(__dirname, "check_site.py"), String(activity?.counts.length ?? 0), ...downloads,
], { cwd: site, stdio: "inherit" });
