const assert = require("node:assert/strict");
const test = require("node:test");
const { content } = require("../layouts/content");

test("All timeline variants use one anchor registry per document", () => {
  const sections = ["experience", "freelance", "projects"].map(kind => ({
    id: kind, kind, items: [{ id: kind + "-item", title: "R&D", start: "2020", end: "2022" }],
  }));
  const build = () => content(sections, null, { locale: "en" }).sections;
  const html = build();
  assert.equal(build(), html);
  assert.equal(html.match(/R&amp;D<\/h3>/g).length, 3);
  assert.equal(html.match(/class="dates"/g).length, 3);
  assert.equal(html.match(/class="freelance"/g).length, 1);
  sections[2].items[0].id = "experience";
  assert.throws(build, /duplicate ID/);
});

test("Project symbols accompany full titles and links without repeating employer symbols", () => {
  const items = [
    { title: "Orbit", url: "https://example.org/" },
    { title: "Atlas" },
    { title: "Engineer", company: "Studio" },
  ];
  const html = content([{ id: "portfolio", kind: "projects", items }], null, { locale: "en" }).sections;
  assert.match(html, /<h3 class="company"><svg[^]*?<\/svg><a href="https:\/\/example.org\/">Orbit<\/a><\/h3>/);
  assert.match(html, /<\/svg>Atlas<\/h3>/);
  assert.match(html, /<h3>Engineer<\/h3>/);
  assert.equal(html.match(/class="company"/g).length, 3);
  assert.doesNotMatch(html, /<img|<text/);
});
