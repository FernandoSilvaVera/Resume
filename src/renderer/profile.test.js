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
  assert.match(html, /id="projects"/);
});
test("Allow minimal profiles without a portrait or calendar", () => {
  const { html } = render({ profile: { name: "Marc Gil", position: "Diseño" } });
  assert.match(html, /<span class="initials">MG<\/span>/);
  assert.doesNotMatch(html, /undefined|class="timeline"|class="group contacts"/);
});
test("Escape text and reject unsafe links or invalid keys", () => {
  assert.match(render({ ...data, profile: { ...data.profile, name: "A & B <C>" } }).html, /A &amp; B &lt;C&gt;/);
  assert.throws(
    () => render({ ...data, contact: { website: "javascript:alert(1)" } }),
    /website/,
  );
  assert.throws(() => render({ ...data, color: "inventado" }), /color/);
  assert.throws(() => render({ ...data, personalExperience: [{ name: "Test", id: "experience" }] }), /duplicate ID/);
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

test("experience entries render one escaped paragraph and reject separate achievements", () => {
  for (const field of ["professionalExperience", "freelanceExperience", "personalExperience"]) {
    const item = { ...data[field][0], description: "A & B\n<C>" };
    const input = { profile: data.profile, [field]: [item] };
    const { html } = render(input);
    const work = html.match(/<div class="work"[^>]*>([\s\S]*?)<\/div>/)[1];
    assert.match(work, /<p>A &amp; B\n&lt;C&gt;<\/p>/);
    assert.doesNotMatch(work, /<ul>/);
    assert.match(work, /<ul class="tools"/);
    item.achievements = "Extra detail";
    assert.throws(() => render(input), /unknown field achievements/);
  }
});

test("public Markdown is opt-in and available without other contact details", () => {
  const profile = { profile: { name: "Alex", position: "Designer" } };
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

test("fixed modules ignore object insertion order and localize headings and language rows", () => {
  const flipped = Object.fromEntries(Object.entries(data).reverse());
  for (const locale of ["en", "es"]) {
    const { html } = render({ ...flipped, locale });
    const indexes = ["experience", "projects", "freelance", "education"].map(id => html.indexOf('id="' + id + '"'));
    assert.ok(indexes.every((i, j) => i >= 0 && (!j || indexes[j - 1] < i)));
    assert.ok(html.includes(locale === "en" ? "Personal projects</h2>" : "Experiencia personal</h2>"));
    assert.ok(html.includes(locale === "en" ? "<li>English · Native</li><li>Spanish · B1</li>" :
      "<li>Inglés · Nativo</li><li>Español · B1</li>"));
  }
});

test("registered skills always use catalog order and the first stack anchor", () => {
  const technologies = { frontend: ["react"], orchestration: ["mcp"], "ai-agents": ["codex"] };
  const { html } = render({ ...data, technologies });
  const [intro, details] = html.split('<div class="sidebar-details">');
  assert.match(intro, /<b>AI agents<\/b>.*<b>Orchestration<\/b>/s);
  assert.match(details, /<b>Frontend<\/b>/);
  assert.doesNotMatch(intro, /<b>Frontend<\/b>/);
  assert.equal(html.match(/id="stack"/g).length, 1);
  assert.doesNotMatch(render({ ...data, technologies: {} }).html, /id="stack"/);
  for (const [key, labels] of Object.entries(require("../catalog/competencies.json"))) {
    for (const locale of ["en", "es"]) {
      const { html } = render({ ...data, locale, competencies: { frontend: [key] } });
      assert(html.includes(locale === "en" ? labels.labelEn : labels.label));
      assert.match(html, /href="#tech-react"/);
      assert.match(html, /class="competencies"><li><svg/);
    }
  }
});

test("one public link is printed even with a matching website contact", () => {
  const links = { publicSiteUrl: "https://cv.example.org/", publicMarkdownUrl: "https://example.org/CV.md" };
  const { html } = render({ ...data, contact: { website: "https://cv.example.org" } }, links);
  assert.equal(html.match(/>cv\.example\.org</g).length, 1);
  assert.doesNotMatch(html, /class="print-site"/);
});

test("the highlight catalog orders, formats and escapes values", () => {
  const highlights = [
    { type: "freelance-projects", platform: "shakersworks", minimum: 3 },
    { type: "accreditation", name: "A&B", issuer: "Institute", year: 2020 },
    { type: "github-ranking", year: 2025, percentile: 1.5, url: "https://example.org/rank" },
  ];
  const { html } = render({ ...data, locale: "es", highlights });
  assert.match(html, /Top 1,5 %.*A&amp;B.*3\+ proyectos/s);
});

test("freelance work without a named client keeps the role and dates", () => {
  const role = { position: "Integration", start: "2024-01", end: "2024-06" };
  const page = { profile: data.profile, freelanceExperience: [role] };
  const { html } = render(page);
  assert.match(html, /Experiencia freelance<\/h2>.*<h3>Integration<\/h3>.*Ene 2024 – jun 2024/s);
  assert.doesNotMatch(html, /class="company-name"/);
  assert.throws(() => render({ ...page, professionalExperience: [role] }), /missing company/);
});
