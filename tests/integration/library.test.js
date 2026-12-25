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
  fs.writeFileSync(path.join(dir, "settings.css"), ":root { --name-size: 41px; }");
  fs.writeFileSync(path.join(dir, "layout.css"), "aside { color: red; }");
  fs.writeFileSync(path.join(dir, "responsive.css"), "aside { color: blue; }");
  fs.writeFileSync(path.join(dir, "content.css"), "aside { color: green; }");
  fs.writeFileSync(path.join(system, "palettes/mint.css"),
    "/* " + JSON.stringify({ id: "mint", title }) + " */\n:root { --ink: blue; }");
  run(root, "tools/build.js", "--profile", "tests/fixtures");
  const read = file => fs.readFileSync(path.join(root, file), "utf8");
  const schema = require(path.join(root, "src/core/profile.js")).schema;
  assert(schema.properties.design.enum.includes("sample"));
  assert(schema.properties.color.enum.includes("mint"));
  assert.match(read("public/assets/js/appearance.js"), /"sample"/);
  assert.match(read("public/assets/css/colors.css"), /data-color="mint"/);
  assert.match(read("public/assets/css/designs/sample.css"), /--name-size: 41px.*red.*green.*blue/s);
  const { resolve } = require(path.join(root, "src/core/appearance.js"));
  assert.equal(resolve("?design=sample").pdf, "cv/designs/sample-mint.pdf");
});

test("cache keys follow emitted files and preserve public paths", t => {
  const root = workspace(t);
  const build = () => run(root, "tools/build.js", "--profile", "tests/fixtures");
  const read = file => fs.readFileSync(path.join(root, "public", file), "utf8");
  const snapshot = () => ["index.html", "comparar.html", "assets/js/appearance.js"].map(read);
  build();
  const original = snapshot();
  assert.match(original[0], /profile\.css\?v=[0-9a-f]{12}"/);
  assert.match(original[1], /preview\.js\?v=[0-9a-f]{12}"/);
  assert.match(original[2], /tecnico\.css\?v=[0-9a-f]{12}"/);
  build();
  assert.deepEqual(snapshot(), original);

  fs.appendFileSync(path.join(root, "src/web/preview/preview.js"), "\n// changed");
  build();
  const changed = snapshot();
  assert.equal(changed[0], original[0]);
  assert.notEqual(changed[1], original[1]);
  assert.equal(changed[2], original[2]);

  fs.appendFileSync(path.join(root, "src/design-system/templates/technical/responsive.css"), "\n/* changed */");
  build();
  snapshot().forEach((value, i) => assert.notEqual(value, changed[i]));
});
