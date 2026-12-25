const test = require("node:test");
const assert = require("node:assert/strict");
const { designs, colors, resolve } = require("../site/assets/js/appearance");

test("la raíz mantiene el aspecto y el PDF actuales", () => {
  const view = resolve("");
  assert.equal(view.design, "actual");
  assert.equal(view.color, "verde");
  assert.equal(view.pdf, "cv/CV.pdf");
});
test("el diseño y el color se resuelven por separado", () => {
  assert.equal(resolve("?design=tecnico").color, "azul");
  assert.equal(resolve("?design=tecnico&color=verde").color, "verde");
  assert.equal(resolve("?color=burdeos").design, "actual");
  assert.equal(resolve("?design=panoramico&color=noexiste").color, "violeta");
  assert.equal(resolve("?design=constructor&color=azul").design, "actual");
  assert.deepEqual(resolve("?design=../otra.css&color=%23ff0"), resolve(""));
});
test("cada combinación tiene una descarga independiente", () => {
  const keys = new Set();
  for (const design of Object.keys(designs)) {
    for (const color of colors) {
      const current = resolve(new URLSearchParams({ design, color }));
      assert.equal(current.design, design);
      assert.equal(current.color, color);
      keys.add(current.pdf);
    }
  }
  assert.equal(keys.size, Object.keys(designs).length * colors.length);
});
