const assert = require("node:assert/strict");
const test = require("node:test");
const { renderTechnologies, buildTechnologies } = require("./build-technologies");
const catalog = require("./technologies.json");

const example = (ids) =>
  `<svg id="cv-icons"></svg>\n<ul class="tools" data-tech="${ids}"></ul>`;

test("cada tecnología conserva su nombre y reutiliza su símbolo", () => {
  const page = renderTechnologies(example("laravel blade react"));
  assert.match(page, /<\/svg>Laravel Blade<\/li>/);
  assert.equal(page.match(/<symbol /g).length, 2);
  assert.equal(page.match(/href="#tech-laravel"/g).length, 2);
  assert.equal(renderTechnologies(page), page);
});

test("el catálogo completo genera etiquetas con texto e iconos decorativos", () => {
  const ids = Object.keys(catalog);
  const page = renderTechnologies(example(ids.join(" ")));
  assert.equal(page.match(/<li><svg aria-hidden="true">/g).length, ids.length);
  assert.doesNotMatch(page, /href="(?:http|\/)/);
});

test("detecta claves incorrectas y listas sin catálogo", () => {
  assert.throws(() => renderTechnologies(example("laravell")), /desconocida/);
  assert.throws(() => renderTechnologies(example("vue vue")), /repetida/);
  assert.throws(() => renderTechnologies(example("php") + '\n<ul class="tools"></ul>'), /data-tech/);
});

test("el HTML publicado está sincronizado con el catálogo", () => {
  buildTechnologies(undefined, true);
});

const sectors = require("./sectors.json");
const sector = (key) => `<span class="sector" data-sector="${key}"></span>`;

test("varias experiencias comparten el mismo símbolo de sector", () => {
  const page = renderTechnologies(example("laravel") + sector("saas-b2b").repeat(2));
  assert.equal(page.match(/<symbol id="sector-saas-b2b"/g).length, 1);
  assert.equal(page.match(/href="#sector-saas-b2b"/g).length, 2);
  assert.equal(page.match(/SaaS B2B/g).length, 2);
  assert.equal(renderTechnologies(page), page);
});

test("cada sector tiene un nombre visible y un SVG decorativo", () => {
  const keys = Object.keys(sectors);
  const page = renderTechnologies(example("php") + keys.map(sector).join("\n"));
  for (const key of keys) {
    const { label, icon = key } = sectors[key];
    assert.ok(page.includes(`<symbol id="sector-${icon}"`));
    assert.ok(page.includes(`<svg aria-hidden="true"><use href="#sector-${icon}"/></svg>${label}</span>`));
  }
});

test("detecta sectores desconocidos o sin clave", () => {
  assert.throws(() => renderTechnologies(example("go") + sector("errata")), /Sector desconocido/);
  assert.throws(() => renderTechnologies(example("go") + '<span class="sector">Moda</span>'), /data-sector/);
});
