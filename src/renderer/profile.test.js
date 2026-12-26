const assert = require("node:assert/strict");
const test = require("node:test");
const { render } = require("./render");
const data = require("../../tests/fixtures/presentation/profile.json");
const { calendar } = require("./components/calendar");

test("Render both documents and preserve sections", () => {
  const { html, comparator } = render(data);
  assert.match(html, /Alex Rivera/);
  assert.equal((html.match(/<article/g) || []).length, 5);
  for (const field of ["employer", "work"]) {
    const group = new RegExp(`<div class="${field}" role="group">`, "g");
    assert.equal((html.match(group) || []).length, 5);
  }
  assert.match(comparator, /data-default-design="compacto"/);
  assert.doesNotMatch(html, /calendar-grid|\.pdf\?|<section[^>]*undefined/);
  assert.match(html, /href="#projects"/);
});
test("Allow minimal profiles without a portrait or calendar", () => {
  const { html } = render({ name: "Marc Gil", role: "Diseño" });
  assert.match(html, /<span class="initials">MG<\/span>/);
  assert.doesNotMatch(html, /undefined|class="timeline"|class="group contacts"/);
});
test("Escape text and reject unsafe links or invalid keys", () => {
  assert.match(render({ ...data, name: "A & B <C>" }).html, /A &amp; B &lt;C&gt;/);
  assert.throws(
    () => render({ ...data, contacts: [{ text: "ejemplo", url: "javascript:alert(1)" }] }),
    /Invalid link/,
  );
  assert.throws(() => render({ ...data, color: "inventado" }), /color/);
  assert.throws(() => render({ ...data, sections: [data.sections[0], data.sections[0]] }), /duplicate ID/);
});
test("Render profile counts with palette variables", () => {
  const contributions = { start: "2025-01-05", counts: [0, 1, 3, 7, 9, 10, 41] };
  const { html } = render(data, { contributions });
  assert.equal((html.match(/width="8" height="8" rx="1.8"/g) || []).length, 7);
  assert.match(html, /var\(--scale4\)/);
  assert.throws(() => calendar({ ...contributions, counts: [-1] }, () => ""), /Calendar/);
});

test("the English example and existing Spanish profiles keep their own labels", () => {
  const contributions = { start: "2025-01-05", counts: [1, 2] };
  const en = render(data, { contributions });
  assert.match(en.html, /lang="en"/);
  assert.match(en.html, /Contact</);
  assert.match(en.html, /Web application<\/span>/);
  assert.match(en.html, /Next day/);
  assert.match(en.comparator, /Open CV/);
  const es = render({ ...data, locale: undefined }, { contributions });
  assert.match(es.html, /lang="es"/);
  assert.match(es.html, /Contacto</);
  assert.match(es.html, /Aplicación web<\/span>/);
  assert.match(es.html, /Día siguiente/);
  assert.match(es.comparator, /Abrir CV/);
  assert.throws(() => render({ ...data, locale: "unknown" }), /locale/);
});

test("activity captions pluralize the total in both languages", () => {
  for (const [locale, one, many] of [["en", "contribution", "contributions"], ["es", "contribución", "contribuciones"]]) {
    for (const [counts, label] of [[[0], many], [[0, 1], one], [[1, 1], many]]) {
      const contributions = { start: "2025-01-05", counts };
      const { html } = render({ ...data, locale }, { contributions });
      assert.ok(html.includes("</span> " + label + "</b>"));
    }
  }
});

test("custom achievements are rendered as escaped text", () => {
  const item = { title: "Talk", achievements: "A & B\n<C>" };
  const sections = [{ id: "events", title: "Events", items: [item] }];
  assert.match(render({ name: "Alex", role: "Designer", sections }).html, /<li>A &amp; B<\/li><li>&lt;C&gt;/);
});

test("public Markdown is opt-in and available without other contact details", () => {
  const profile = { name: "Alex", role: "Designer" };
  const publicMarkdownUrl = "https://example.org/CV.md";
  assert.doesNotMatch(render(profile).html, /text\/markdown|class="agent-link"/);
  const { html } = render(profile, { publicMarkdownUrl });
  assert.match(html, /rel="alternate" type="text\/markdown"/);
  assert.doesNotMatch(html, /¿Eres un agente|agent-link|CV para agentes/);
  assert.equal(html.split(publicMarkdownUrl).length - 1, 1);
  assert.doesNotMatch(render(data, { publicMarkdownUrl }).html, /Read CV in Markdown|AI agent/);
  const publicSiteUrl = "https://cv.example.org/";
  const printed = render(data, { publicMarkdownUrl, publicSiteUrl }).html;
  assert.match(printed, /class="print-site" href="https:\/\/cv.example.org\/"/);
  assert.throws(() => render(profile, { publicSiteUrl }), /public Markdown/);
  assert.throws(() => render(profile, { publicMarkdownUrl, publicSiteUrl: "https://example.org/cv" }), /site root/);
  for (const url of ["http://example.org", "https://user@example.org", "file:///tmp/CV.md",
    "javascript:alert(0)", "https://example.org/private?key=x", "//example.org/CV.md"]) {
    assert.throws(() => render(profile, { publicMarkdownUrl: url }), /public Markdown/);
  }
});

test("Only selected skill groups move ahead of sidebar details", () => {
  const skill = { label: "Agents", tech: ["codex", "codex-cloud"] };
  const orchestration = { label: "Orchestration", tech: ["mcp", "agent-skills", "agents-md", "subagents"] };
  const featured = [skill, orchestration].map(item => ({ ...item, featured: true }));
  const withSkills = skills => render({ ...data, skills }).html;
  const mixed = withSkills([data.skills[0], ...featured]);
  const [intro, details] = mixed.split('<div class="sidebar-details">');
  assert.match(intro, /<b>Agents<\/b>.*<b>Orchestration<\/b>/s);
  assert.match(details, /<b>Development<\/b>/);
  assert.doesNotMatch(details, /<b>Agents<\/b>|<b>Orchestration<\/b>/);
  assert.doesNotMatch(intro, /<b>Development<\/b>|href="#codex-cloud"/);
  for (const html of [mixed, withSkills(featured), withSkills([skill])]) {
    assert.equal(html.match(/id="stack"/g).length, 1);
    assert.equal(html.match(/<b>Agents<\/b>/g).length, 1);
  }
  assert.doesNotMatch(withSkills([]), /id="stack"/);
  assert.throws(() => withSkills([{ ...skill, featured: "yes" }]), /featured/);
});

test("Section defaults are localized independently of published anchors", () => {
  const section = { id: "history", kind: "experience", items: [{ title: "Engineer" }] };
  const page = (overrides, locale) => render({ ...data, locale, sections: [{ ...section, ...overrides }] }).html;
  assert.match(page({}, "en"), /id="history">\s*<h2><svg.*Work experience<\/h2>/s);
  assert.match(page({}, "es"), /Experiencia profesional<\/h2>/);
  assert.match(page({ title: "R&D" }), /R&amp;D<\/h2>/);
  assert.match(page({ kind: undefined, title: "Custom" }), /<h2>Custom<\/h2>/);
  assert.throws(() => page({ kind: "constructor" }), /kind/);
  assert.throws(() => page({ kind: undefined }), /kind or title/);
});

test("Skill group defaults preserve explicit labels, order and canonical keys", () => {
  const skill = { group: "data", tech: ["redis"] };
  const page = (item, locale) => render({ ...data, locale, skills: [item] }).html;
  assert.match(page(skill, "es"), /<b>Datos y caché<\/b>/);
  assert.match(page(skill, "en"), /<b>Data and caching<\/b>/);
  assert.match(page({ ...skill, label: "A & B" }), /<b>A &amp; B<\/b>/);
  assert.throws(() => page({ tech: ["redis"] }), /group or label/);
  assert.throws(() => page({ ...skill, group: "constructor" }), /group/);
  assert.throws(() => page({ ...skill, tech: ["Golang"] }), /tech/);
});

test("Every section kind and skill group has working defaults in both locales", () => {
  const kinds = require("../catalog/sections.json");
  const groups = require("../catalog/technology-groups.json");
  for (const locale of ["es", "en"]) {
    const label = locale === "es" ? "label" : "labelEn";
    const sections = Object.keys(kinds).map(kind => ({
      id: "sample-" + kind, kind, items: [{ title: "Sample" }],
    }));
    const skills = Object.keys(groups).map(group => ({ group, tech: ["go"] }));
    const { html } = render({ name: "Sam Example", role: "Developer", locale, sections, skills });
    for (const item of Object.values(kinds)) {
      assert.ok(item[label]?.trim());
      assert.ok(html.includes(item[label] + "</h2>"), item[label]);
    }
    for (const item of Object.values(groups)) {
      assert.ok(item[label]?.trim());
      assert.ok(html.includes("<b>" + item[label] + "</b>"), item[label]);
    }
  }
});

test("print a single site domain with or without a matching contact label", () => {
  const links = { publicSiteUrl: "https://cv.example.org/", publicMarkdownUrl: "https://example.org/CV.md" };
  const page = contacts => render({ name: "Alex", role: "Designer", contacts }, links).html;
  assert.match(page(undefined), /class="group contacts print-site"/);
  const label = { url: links.publicSiteUrl, text: "Portfolio", icon: "website" };
  assert.match(page([label]), /class="screen-site">Portfolio<\/span><span class="print-site">cv.example.org/);
  const direct = page([{ ...label, url: "https://cv.example.org", text: "cv.example.org" }]);
  assert.equal(direct.match(/>cv\.example\.org</g).length, 1);
  assert.doesNotMatch(direct, /class="print-site"/);
});

test("Sidebar competencies support catalog entries and escaped text in both languages", () => {
  const page = (competencies, locale = "es") => render({
    name: "Sam Example", role: "Operations", locale,
    skills: [{ label: "Operations", featured: true, competencies }],
  }).html;
  const html = page([{ key: "negotiation" }, { text: "Routes & <planning>", icon: "location" }, { text: "Stock" }]);
  assert.match(html, /Competencias<\/div>/);
  assert.match(html, /Negociación.*Routes &amp; &lt;planning&gt;.*<li>Stock<\/li>/);
  assert.equal((html.match(/<svg class="icon"/g) || []).length, 2);
  assert.doesNotMatch(html, /Tecnologías/);
  assert.match(page([{ key: "negotiation" }], "en"), /Skills<\/div>.*\s.*Negotiation/);
  for (const invalid of [[], [{}], [{ text: " " }], [{ key: "unknown" }], [{ text: "foo", icon: "unknown" }], [{ key: "negotiation", text: "other" }]]) {
    assert.throws(() => page(invalid), /competencies/);
  }
  assert.throws(() => render({ ...data, skills: [{ label: "Empty" }] }), /tech or competencies/);
});

test("Mixed skill groups retain brand artwork and localize catalog competencies", () => {
  for (const [key, labels] of Object.entries(require("../catalog/competencies.json"))) {
    for (const locale of ["en", "es"]) {
      const { html } = render({ ...data, locale, skills: [
        { label: "Team", tech: ["react"], competencies: [{ key }] },
      ] });
      assert(html.includes(locale === "en" ? labels.labelEn : labels.label));
      assert.match(html, /href="#tech-react"/);
      assert.match(html, /class="competencies"><li><svg/);
    }
  }
});
