const assert = require("node:assert/strict");
const test = require("node:test");
const { renderTechnologies, buildTechnologies } = require("./build-technologies");
const catalog = require("./technologies.json");

const example = (ids) =>
  `<svg id="technology-icons"></svg>\n<ul class="tools" data-tech="${ids}"></ul>`;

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
