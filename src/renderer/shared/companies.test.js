const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const catalog = require("../../catalog/companies.json");
const { companyMark } = require("./companies");
const { render } = require("../render");

test("company names use curated aliases and never fuzzy matching", () => {
  assert.match(companyMark("Imaweb"), /^data:image\/svg\+xml;base64,/);
  assert.equal(companyMark(" Imaweb  / Nextlane "), companyMark("NEXTLANE"));
  assert.match(companyMark("ItegGO Consulting"), /^data:image\/png;base64,/);
  for (const value of ["Nextlane project", "Next", "RedTeam Technology", "Junno Power", "", undefined]) {
    assert.equal(companyMark(value), "");
  }
});

test("catalog sources and assets are self-contained and reviewed formats", () => {
  const assets = [];
  for (const item of Object.values(catalog)) {
    assert.match(item.mark, /^[a-z0-9-]+\.(svg|png)$/);
    assert.ok(item.names.length > 0 && item.names.every(name => name.trim()));
    assert.equal(new URL(item.source).protocol, "https:");
    assets.push(item.mark);
    const bytes = fs.readFileSync(path.join(__dirname, "../../catalog/companies", item.mark));
    if (item.mark.endsWith(".svg")) {
      assert.match(bytes.toString(), /<svg/);
      assert.doesNotMatch(bytes.toString(), /<script|<foreignObject|<image|\bon\w+=|\bhref=|<!ENTITY/i);
    } else assert.equal(bytes.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  }
  assert.deepEqual(fs.readdirSync(path.join(__dirname, "../../catalog/companies")).sort(), assets.sort());
});

test("explicit logo overrides catalog, catalog overrides initials, unknown company keeps initials", () => {
  const profile = { profile: { name: "Alex Example", position: "Developer" } };
  const entry = { company: "Imaweb", position: "Developer", initials: "IM" };
  const make = item => render({ ...profile, professionalExperience: [item] }, { image: () => "data:image/png;base64,custom" }).html;
  assert.ok(make(entry).includes(companyMark("Nextlane")));
  assert.doesNotMatch(make(entry), /class="monogram"/);
  assert.match(make({ ...entry, logo: "images/custom.png" }), /src="data:image\/png;base64,custom"/);
  assert.ok(!make({ ...entry, logo: "images/custom.png" }).includes(companyMark("Nextlane")));
  assert.match(make({ ...entry, company: "Example Studio" }), /class="monogram"/);
  assert.ok(!render({ ...profile, personalExperience: [{ name: "Nextlane", initials: "N" }] }).html.includes(companyMark("Nextlane")));
});
