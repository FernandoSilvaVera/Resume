const assert = require("node:assert/strict");
const test = require("node:test");
const { render } = require("../render");
const { companyMark } = require("../shared/companies");

const profile = { name: "Alex", position: "Engineer" };
const degree = { qualification: "Systems <A>", institution: "School of Arts & Sciences", start: "2018-09", end: "2020-06" };
const education = { items: [degree] };
const page = ({ items, placement, image }) => render({
  profile, education: items, professionalExperience: placement === "sidebar"
    ? Array(3).fill({ company: "Example", position: "Engineer" }) : [],
}, { image }).html;

test("Education uses explicit images before exact institution matches in either position", () => {
  const known = { ...degree, institution: "Imaweb", url: "https://example.org/study" };
  const image = file => "asset:" + file;
  for (const placement of ["main", "sidebar"]) {
    const show = item => page({ items: [item], placement, image });
    const catalog = show(known);
    assert.ok(catalog.includes(companyMark("Nextlane")));
    assert.match(catalog, /alt=""[^>]*>[^<]*(?:<span class="institution">)?Imaweb/);
    const custom = show({ ...known, logo: "images/school.png" });
    assert.equal(custom.split('src="asset:images/school.png"').length, 2);
    assert.ok(!custom.includes(companyMark("Nextlane")));
    assert.match(custom, /href="https:\/\/example.org\/study">Systems &lt;A&gt;<\/a>/);
    assert.match(custom, /Sep 2018 – jun 2020/);
    assert.doesNotMatch(show({ ...degree, institution: "Imaweb Academy", qualification: "Nextlane" }), /<img /);
    assert.match(show({ qualification: "Design", logo: "images/design.png" }), /<img [^>]+>Design/);
    assert.throws(() => show({ ...degree, logo: "images/../outside.png" }), /education\[0\].logo/);
  }
});

test("A single qualification keeps both dates and its complete school in either position", () => {
  for (const placement of ["main", "sidebar"]) {
    const html = page({ ...education, placement });
    assert.equal(html.match(/id="education"/g).length, 1);
    assert.equal(html.match(/Systems &lt;A&gt;/g).length, 1);
    assert.match(html, /School of Arts &amp; Sciences/);
    assert.match(html, /Sep 2018 – jun 2020/);
    assert.doesNotMatch(html, /company-name">School/);
    assert.match(html, placement === "main" ? /class="timeline"/ : /class="group education"/);
  }
});

test("Multiple qualifications preserve partial dates, optional links and descriptions", () => {
  const items = [
    { ...degree, start: undefined, url: "https://example.org/", description: "R&D" },
    { qualification: "Design", start: "2021" }, { qualification: "Music" },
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
