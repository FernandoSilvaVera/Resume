const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const { workspace, compose, run } = require("../fixtures/workspace.cjs");

test("Independent biographies share catalogs without carrying profile data forward", t => {
  const root = workspace(t);
  function build(folder, markdown, profile, metadata) {
    const source = path.resolve(root, "..", folder);
    fs.mkdirSync(source);
    const file = path.join(source, "CV.md");
    fs.writeFileSync(file, markdown);
    compose(root, source, profile, undefined, metadata);
    run(root, "tools/build.js", "--profile", source);
    assert.equal(fs.readFileSync(file, "utf8"), markdown);
    return fs.readFileSync(path.join(root, "public/index.html"), "utf8");
  }

  const backend = build("services",
    "# Lee Example\n\nBackend engineer. I built a reporting service with Golang and Postgres.",
    {
      name: "Lee Example", role: "Backend engineer", locale: "en",
      skills: [{ group: "data", tech: ["postgresql"] }],
      sections: [{ id: "portfolio", kind: "projects", items: [
        { title: "Reporting service", tech: ["go", "postgresql"] },
      ] }],
    }, { publicMarkdownUrl: "https://example.org/lee/CV.md" });
  assert.match(backend, /Personal projects<\/h2>/);
  assert.match(backend, /Data and caching<\/b>/);
  assert.match(backend, /data-tech="go postgresql"/);
  assert.match(backend, /https:\/\/example.org\/lee\/CV.md/);

  const frontend = build("interfaces",
    "# Ana Demo\n\nDesarrolladora frontend.\n\n## Mis trabajos\n\nCreé un buscador con TypeScript y VistaKit.",
    {
      name: "Ana Demo", role: "Desarrolladora frontend", locale: "es",
      skills: [{ group: "languages", tech: ["typescript"], featured: true }],
      sections: [{ id: "muestras", kind: "projects", items: [
        { title: "Buscador", description: "Usé VistaKit.", tech: ["typescript"] },
      ] }],
    });
  assert.match(frontend, /Experiencia personal<\/h2>/);
  assert.match(frontend, /Lenguajes<\/b>/);
  assert.match(frontend, /Usé VistaKit\./);
  assert.match(frontend, /id="tech-typescript"/);
  assert.doesNotMatch(frontend, /Lee Example|tech-postgresql|Reporting service|text\/markdown|example.org/);

  const custom = build("writing", "# Kim Sample\n\nI write field guides.\n\n- Bird calls",
    {
      name: "Kim Sample", role: "Field guide writer", locale: "en",
      sections: [{ id: "books", title: "Field guides", items: [{ title: "Bird calls" }] }],
    });
  assert.match(custom, /<h2>Field guides<\/h2>/);
  assert.match(custom, /Bird calls/);
  assert.doesNotMatch(custom, /Ana Demo|VistaKit|Lee Example|data-tech=|text\/markdown/);
});

test("Role guides stay discoverable and reference existing technology groups", () => {
  const repo = path.resolve(__dirname, "../..");
  const dir = path.join(repo, ".agents/skills/cv-compose/references/roles");
  const index = fs.readFileSync(path.join(repo, "docs/architecture/roles.md"), "utf8");
  const groups = require("../../src/catalog/technology-groups.json");
  const guides = fs.readdirSync(dir).filter(name => name.endsWith(".md"));
  assert.ok(guides.length);
  for (const name of guides) {
    assert.ok(index.includes("/references/roles/" + name + ")"), name);
    const source = fs.readFileSync(path.join(dir, name), "utf8");
    const keys = [...source.matchAll(/`([a-z][a-z0-9-]*)`/g)];
    assert.ok(keys.length, name);
    for (const [, key] of keys) assert.ok(Object.hasOwn(groups, key), name + ": " + key);
  }
});
