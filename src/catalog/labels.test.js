const assert = require("node:assert/strict");
const test = require("node:test");
const { renderTechnologies } = require("../catalog/labels");
const catalog = require("./technologies.json");

const example = (ids) =>
  `<svg id="cv-icons"></svg>\n<ul class="tools" data-tech="${ids}"></ul>`;

test("Reuse the same technology symbol", () => {
  const page = renderTechnologies(example("laravel blade react"));
  assert.match(page, /<\/svg>Laravel Blade<\/li>/);
  assert.equal(page.match(/<symbol /g).length, 2);
  assert.equal(page.match(/href="#tech-laravel"/g).length, 2);
  assert.equal(renderTechnologies(page), page);
});

test("Render every technology as text with a decorative icon", () => {
  const ids = Object.keys(catalog);
  const page = renderTechnologies(example(ids.join(" ")));
  assert.equal(page.match(/<li><svg aria-hidden="true">/g).length, ids.length);
  assert.doesNotMatch(page, /href="(?:http|\/)/);
});

test("Reject unknown and duplicate keys", () => {
  assert.throws(() => renderTechnologies(example("laravell")), /Unknown technology/);
  assert.throws(() => renderTechnologies(example("vue vue")), /Duplicate technology/);
  assert.throws(() => renderTechnologies(example("php") + '\n<ul class="tools"></ul>'), /data-tech/);
});

test("Keep the sample synchronized with the catalog", () => {
  const { render } = require("../renderer/render");
  const { html } = render(require("../../tests/fixtures/presentation/profile.json"));
  assert.equal(renderTechnologies(html, "en"), html);
});

const sectors = require("./sectors.json");
const sector = (key) => `<span class="sector" data-sector="${key}"></span>`;

test("Share sector symbols across entries", () => {
  const page = renderTechnologies(example("laravel") + sector("saas-b2b").repeat(2));
  assert.equal(page.match(/<symbol id="sector-saas-b2b"/g).length, 1);
  assert.equal(page.match(/href="#sector-saas-b2b"/g).length, 2);
  assert.equal(page.match(/SaaS B2B/g).length, 2);
  assert.equal(renderTechnologies(page), page);
});

test("Render all sector labels", () => {
  const keys = Object.keys(sectors);
  const page = renderTechnologies(example("php") + keys.map(sector).join("\n"));
  for (const key of keys) {
    const { label, icon = key } = sectors[key];
    assert.ok(page.includes(`<symbol id="sector-${icon}"`));
    assert.ok(page.includes(`<svg aria-hidden="true"><use href="#sector-${icon}"/></svg>${label}</span>`));
  }
});

test("Reject missing and unknown sectors", () => {
  assert.throws(() => renderTechnologies(example("go") + sector("errata")), /Unknown sector/);
  assert.throws(() => renderTechnologies(example("go") + '<span class="sector">Moda</span>'), /data-sector/);
});

test("Preserve brand colors and inherit sector colors", () => {
  const page = renderTechnologies(example(Object.keys(catalog).join(" ")) + sector("saas-b2b"));
  for (const [, paths] of page.matchAll(/<symbol id="tech-[^"]+"[^>]*>(.*?)<\/symbol>/g)) {
    assert.doesNotMatch(paths, /currentColor/);
    assert.match(paths, /(?:fill|stroke)="#[0-9a-f]{6}"/i);
  }
  assert.match(page, /id="sector-saas-b2b"[^>]*><path [^>]*stroke="currentColor"/);
  for (const [id, colors] of [["gitlab", ["#E24329", "#FC6D26", "#FCA326"]], ["php", ["#777BB3", "#000000", "#FFFFFF"]]]) {
    const paths = page.split(`id="tech-${id}"`)[1].split("</symbol>")[0];
    for (const color of colors) assert.ok(paths.includes(`fill="${color}"`));
  }
  assert.equal(renderTechnologies(page), page);
});

test("Reject external colors and invalid paths", () => {
  const layer = catalog.gitlab.layers[1];
  const original = { ...layer };
  try {
    layer.color = "url(https://example.org)";
    assert.throws(() => renderTechnologies(example("gitlab")), /SVG color/);
    layer.color = original.color;
    layer.path = 'M0 0"/>';
    assert.throws(() => renderTechnologies(example("gitlab")), /SVG path/);
  } finally {
    Object.assign(layer, original);
  }
});

test("Technology hints reference known groups and unambiguous names", () => {
  const groups = require("./technology-groups.json");
  const names = new Map();
  for (const [id, item] of Object.entries(catalog)) {
    assert.ok(item.groups.length, id);
    for (const group of item.groups) assert.ok(Object.hasOwn(groups, group), id + ": " + group);
    for (const name of [id, item.label, item.labelEn, ...(item.aliases ?? [])].filter(Boolean)) {
      const key = name.trim().toLowerCase();
      assert.ok(key && (!names.has(key) || names.get(key) === id), name);
      names.set(key, id);
    }
  }
});

test("Only selected engineering symbols reach the page", () => {
  const page = renderTechnologies(example("typescript postgresql"));
  assert.equal(page.match(/<symbol /g).length, 2);
  assert.match(page, /id="tech-typescript"[^>]*><path fill="#3178C6"/);
  assert.match(page, /id="tech-postgresql"[^>]*><path fill="#4169E1"/);
  assert.doesNotMatch(page, /Postgres<|langgraph|simple-icons|aliases/);
});

test("Carry individual notices only on selected symbols", () => {
  const page = renderTechnologies(example("angular opentelemetry git"));
  assert.equal(page.match(/data-credit=/g).length, 3);
  assert.match(page, /Git by Jason Long.*creativecommons.org\/licenses\/by\/3.0/);
  assert.match(page, /Angular by Google.*creativecommons.org\/licenses\/by\/4.0/);
  assert.match(page, /OpenTelemetry by CNCF.*creativecommons.org\/licenses\/by\/4.0/);
  assert.doesNotMatch(renderTechnologies(example("go")), /data-credit=/);
});

test("Render services, frameworks and project tools from the shared catalog", () => {
  const keys = "symfony fastapi mysql rabbitmq kotlin firebase arduino opencv unity filament gemini";
  const page = renderTechnologies(example(keys));
  for (const id of keys.split(" ")) {
    assert.ok(page.includes('href="#tech-' + id + '"'));
    assert.ok(page.includes("</svg>" + catalog[id].label + "</li>"));
    assert.ok(catalog[id].source);
  }
});
