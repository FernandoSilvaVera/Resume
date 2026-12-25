const assert = require("node:assert/strict");
const test = require("node:test");
const { content } = require("../layouts/content");

test("All timeline variants use one anchor registry per document", () => {
  const sections = ["experience", "freelance", "projects"].map(kind => ({
    id: kind, kind, items: [{ id: kind + "-item", title: "R&D", dates: "2020 – 2022" }],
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
