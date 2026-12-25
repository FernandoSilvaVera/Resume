const assert = require("node:assert/strict");
const test = require("node:test");
const { renderTechnologies } = require("../catalog/labels");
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

test("the fictional CV is synchronized with its catalog", () => {
  const { render } = require("../renderer/render");
  const { html } = render(require("../../examples/profile.json"));
  assert.equal(renderTechnologies(html), html);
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

test("los símbolos de tecnología conservan sus colores y los sectores heredan el del texto", () => {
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

test("se rechazan colores externos y trazados inválidos en cualquier capa", () => {
  const layer = catalog.gitlab.layers[1];
  const original = { ...layer };
  try {
    layer.color = "url(https://example.org)";
    assert.throws(() => renderTechnologies(example("gitlab")), /Color SVG/);
    layer.color = original.color;
    layer.path = 'M0 0"/>';
    assert.throws(() => renderTechnologies(example("gitlab")), /Trazado SVG/);
  } finally {
    Object.assign(layer, original);
  }
});
