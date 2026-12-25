const test = require("node:test");
const assert = require("node:assert/strict");
const { designs, colors, resolve } = require("../core/appearance");

test("Keep default layout and PDF", () => {
  const view = resolve("");
  assert.equal(view.design, "actual");
  assert.equal(view.color, "verde");
  assert.equal(view.pdf, "cv/CV.pdf");
});
test("Resolve design and color independently", () => {
  assert.equal(resolve("?design=tecnico").color, "azul");
  assert.equal(resolve("?design=tecnico&color=verde").color, "verde");
  assert.equal(resolve("?color=burdeos").design, "actual");
  assert.equal(resolve("?design=panoramico&color=noexiste").color, "violeta");
  assert.equal(resolve("?design=constructor&color=azul").design, "actual");
  assert.deepEqual(resolve("?design=../otra.css&color=%23ff0"), resolve(""));
});
test("Give each combination a unique download", () => {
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

test("the profile schema accepts every registered design and palette", () => {
  const { properties } = require("./profile").schema;
  assert.deepEqual(properties.design.enum, Object.keys(designs));
  assert.deepEqual(properties.color.enum, colors);
});
