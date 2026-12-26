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
  assert.equal(html.match(/<h3>R&amp;D<\/h3>/g).length, 3);
  assert.equal(html.match(/class="dates"/g).length, 3);
  assert.equal(html.match(/class="freelance"/g).length, 1);
  sections[2].items[0].id = "experience";
  assert.throws(build, /duplicate ID/);
});

test("Project marks accompany the title without replacing its link or repeating work logos", () => {
  const items = [
    { title: "Orbit", logo: "images/orbit.svg", url: "https://example.org/" },
    { title: "Atlas", logo: "images/atlas.svg" },
    { title: "Engineer", company: "Studio", logo: "images/studio.svg" },
  ];
  const image = file => "asset:" + file;
  const html = content([{ id: "portfolio", kind: "projects", items }], image, { locale: "en" }).sections;
  assert.match(html, /<h3[^>]*><img src="asset:images\/orbit.svg"[^>]*alt=""[^>]*><a href="https:\/\/example.org\/">Orbit<\/a><\/h3>/);
  assert.match(html, /<h3[^>]*><img src="asset:images\/atlas.svg"[^>]*>Atlas<\/h3>/);
  assert.equal(html.match(/asset:images\/studio.svg/g).length, 1);
  assert.match(html, /<h3>Engineer<\/h3>/);
});
