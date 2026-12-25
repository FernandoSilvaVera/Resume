const assert = require("node:assert/strict");
const test = require("node:test");
const { render } = require("../render");

const profile = { name: "Alex", role: "Engineer" };
const degree = { title: "Systems <A>", institution: "School of Arts & Sciences", start: "Sep 2018", end: "Jun 2020" };
const education = { id: "education", kind: "education", items: [degree] };
const page = (...sections) => render({ ...profile, sections }).html;

test("A single qualification keeps both dates and its complete school in either position", () => {
  for (const placement of ["main", "sidebar"]) {
    const html = page({ ...education, placement });
    assert.equal(html.match(/id="education"/g).length, 1);
    assert.equal(html.match(/Systems &lt;A&gt;/g).length, 1);
    assert.match(html, /School of Arts &amp; Sciences/);
    assert.match(html, /Sep 2018 – Jun 2020/);
    assert.doesNotMatch(html, /company-name/);
    assert.match(html, placement === "main" ? /class="timeline"/ : /class="group education"/);
  }
});

test("Multiple qualifications preserve partial dates, optional links and descriptions", () => {
  const items = [
    { ...degree, start: undefined, url: "https://example.org/", description: "R&D" },
    { title: "Design", start: "2021" }, { title: "Music" },
  ];
  for (const placement of ["main", "sidebar"]) {
    const html = page({ ...education, placement, items });
    assert.match(html, /href="https:\/\/example.org\/"/);
    assert.match(html, /Jun 2020/);
    assert.match(html, /R&amp;D/);
    assert.match(html, /Inicio en 2021/);
    assert.doesNotMatch(html, / – |undefined/);
  }
  assert.doesNotMatch(page({ ...education, items: [] }), /id="education"/);
});

test("Validate section placement, anchor conflicts and ambiguous date fields", () => {
  assert.throws(() => page(education, { ...education, id: "more" }), /one education/);
  assert.throws(() => page({ ...education, placement: "sidebar", kind: "experience" }), /placement/);
  assert.throws(() => page({ ...education, items: [{ ...degree, dates: "2020" }] }), /dates/);
  assert.throws(() => page({ ...education, placement: "sidebar", headingId: "education" }), /duplicate ID/);
});
