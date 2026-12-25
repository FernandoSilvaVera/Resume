const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { workspace, run } = require("../fixtures/workspace.cjs");

test("adding a template and palette updates browser assets, PDF paths and profile validation", t => {
  const root = workspace(t);
  const system = path.join(root, "src/design-system");
  const dir = path.join(system, "templates/simplicity");
  fs.mkdirSync(dir);
  const title = { en: "Sample", es: "Ejemplo" };
  fs.writeFileSync(path.join(dir, "template.json"), JSON.stringify({ id: "sample", color: "mint", title }));
  fs.writeFileSync(path.join(dir, "layout.css"), "aside { color: red; }");
  fs.writeFileSync(path.join(system, "palettes/mint.css"),
    "/* " + JSON.stringify({ id: "mint", title }) + " */\n:root { --ink: blue; }");
  run(root, "tools/build.js", "--profile", "profiles/example");
  const read = file => fs.readFileSync(path.join(root, file), "utf8");
  const schema = require(path.join(root, "src/core/profile.js")).schema;
  assert(schema.properties.design.enum.includes("sample"));
  assert(schema.properties.color.enum.includes("mint"));
  assert.match(read("public/assets/js/appearance.js"), /"sample"/);
  assert.match(read("public/assets/css/colors.css"), /data-color="mint"/);
  assert.match(read("public/assets/css/designs/sample.css"), /aside/);
  const { resolve } = require(path.join(root, "src/core/appearance.js"));
  assert.equal(resolve("?design=sample").pdf, "cv/designs/sample-mint.pdf");
});
