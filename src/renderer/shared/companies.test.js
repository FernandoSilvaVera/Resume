const assert = require("node:assert/strict");
const test = require("node:test");
const { entrySymbol } = require("./sigils");
const { icon } = require("./icons");
const sigils = require("../../catalog/sigils.json");
const { render } = require("../render");
const profile = require("../../../tests/fixtures/presentation/profile.json");

test("resolve only curated company and project aliases in separate namespaces", () => {
  assert.equal(entrySymbol({ company: "  ITEGGO   consulting " }), sigils.IG);
  assert.equal(entrySymbol({ company: "Imaweb" }), sigils.IW);
  assert.equal(entrySymbol({ company: "Imaweb / Nextlane" }), sigils.NX);
  assert.equal(entrySymbol({ title: "Resume" }, "projects"), sigils.RS);
  assert.equal(entrySymbol({ company: "Resume" }), icon("experience"));
  assert.equal(entrySymbol({ title: "Nextlane" }, "projects"), icon("projects"));
  assert.equal(entrySymbol({ company: "Unknown Nextlane client" }), icon("experience"));
  assert.equal(entrySymbol({ title: "__proto__" }, "projects"), icon("projects"));
  assert.equal(entrySymbol({ title: "Qualification" }, "education"), "");
});

test("legacy artwork fields remain valid without loading images or leaking initials", () => {
  const html = render({ ...profile, professionalExperience: [{
    company: "Imaweb", position: "Developer", initials: "OLD", logo: "images/private.svg",
  }], personalExperience: [{ name: "Unknown project", initials: "XX" }] }, {
    image: () => { throw new Error("Legacy artwork was loaded"); },
  }).html;
  assert.ok(html.includes(sigils.IW));
  assert.ok(html.includes(icon("projects")));
  assert.match(html, /Imaweb<\/span>/);
  assert.match(html, /Unknown project<\/h3>/);
  assert.doesNotMatch(html, /private\.svg|OLD|>XX<|class="monogram"/);
});

test("entry catalogs contain only used decorative local path artwork and unique aliases", () => {
  const used = new Set();
  for (const kind of ["companies", "projects"]) {
    const names = new Set();
    for (const entry of Object.values(require("../../catalog/" + kind + ".json"))) {
      assert.ok(Object.hasOwn(sigils, entry.sigil));
      used.add(entry.sigil);
      for (const name of entry.names) {
        const normalized = name.trim().replace(/\s+/g, " ").toLowerCase();
        assert.ok(!names.has(normalized));
        names.add(normalized);
      }
    }
  }
  assert.deepEqual([...used].sort(), Object.keys(sigils).sort());
  for (const svg of Object.values(sigils)) {
    assert.match(svg, /aria-hidden="true"/);
    assert.match(svg, /viewBox="0 0 24 24"/);
    assert.doesNotMatch(svg, /<text|<image|<script|<foreignObject|href=|\bon\w+=/);
    assert.equal(svg.match(/<path /g).length, 2);
  }
});
