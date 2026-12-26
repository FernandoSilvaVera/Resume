const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { compose, workspace, run } = require("../fixtures/workspace.cjs");

test("a missing composition never falls back to Markdown or another person", t => {
  const root = workspace(t);
  fs.rmSync(path.join(root, ".generated"), { recursive: true });
  assert.throws(() => run(root, "tools/build.js", "--profile", "tests/fixtures"), /cv-compose/);
  assert(!fs.existsSync(path.join(root, "public")));
});

test("unconfigured builds never fall back to a sample or publish another profile", t => {
  const root = workspace(t);
  for (const args of [[], ["--owner"], ["--validate"]]) {
    assert.throws(() => run(root, "tools/build.js", ...args), /RESUME_LOCAL_PATH/);
  }
  assert(!fs.existsSync(path.join(root, "public")));
  assert(!fs.existsSync(path.join(root, "site")));
});

test("CI can build the fictional fixture explicitly", t => {
  const root = workspace(t);
  run(root, "tools/build.js", "--owner", "--profile", "tests/fixtures");
  const page = fs.readFileSync(path.join(root, "site/index.html"), "utf8");
  assert.match(page, /Alex Rivera/);
  assert(fs.existsSync(path.join(root, "site/favicon.svg")));
});

test("a saved connection can refresh a private CV without leaking source details", t => {
  const root = workspace(t);
  const local = path.resolve(root, "../Profile #1");
  fs.mkdirSync(local);
  const file = path.join(local, "CV.md");
  const remote = "https://example.org/private/biography";
  const config = `RESUME_REPOSITORY=${remote}\nRESUME_REF=main\nRESUME_LOCAL_PATH="../Profile #1"\n`;
  fs.writeFileSync(path.join(root, ".env"), config);
  const profile = {
    profile: { name: "Sam Demo", position: "Coordinadora" }, design: "editorial", color: "azul",
    competencies: { tools: ["negotiation", "training"] },
  };
  const page = () => fs.readFileSync(path.join(root, "public/index.html"), "utf8");
  const first = "Coordino 12 vehículos.";
  const next = "Coordino 14 vehículos.";
  const source = text => "# Sam Demo\n\nCoordinadora. " + text + "\nNegociación y formación de equipos.\nNota privada.";
  fs.writeFileSync(file, source(first));
  compose(root, local, { ...profile, profile: { ...profile.profile, summary: first } }, undefined, { repository: remote, revision: "a".repeat(40) });
  run(root, "tools/build.js");
  const previous = page();
  assert(previous.includes(first));

  fs.writeFileSync(file, source(next));
  assert.throws(() => run(root, "tools/build.js", "--validate"), /CV.md changed/);
  assert.throws(() => run(root, "tools/build.js"), /CV.md changed/);
  assert.equal(page(), previous);

  compose(root, local, { ...profile, profile: { ...profile.profile, summary: next } }, undefined, { repository: remote, revision: "b".repeat(40) });
  run(root, "tools/build.js");
  const updated = page();
  for (const value of [next, "Formación de equipos", "Negociación", 'data-default-design="editorial"', 'data-default-color="azul"'])
    assert(updated.includes(value), value);
  for (const value of [first, "Nota privada", remote, "Alex Rivera", "data-tech="])
    assert(!updated.includes(value), value);
  for (const route of ["CV.md", "index.md", "llms.txt", ".env", ".generated"])
    assert(!fs.existsSync(path.join(root, "public", route)), route);
  assert.equal(fs.readFileSync(file, "utf8"), source(next));
  assert.equal(fs.readFileSync(path.join(root, ".env"), "utf8"), config);
});
