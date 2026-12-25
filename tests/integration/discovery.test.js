const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { compose, workspace, run } = require("../fixtures/workspace.cjs");

test("only explicit publication exposes the verified biography and its public directory", t => {
  const root = workspace(t);
  const local = path.join(root, "tests/fixtures");
  const file = name => path.join(root, "public", name);
  const read = name => fs.readFileSync(file(name), "utf8");
  const options = {
    publicSiteUrl: "https://cv.example.org/",
    publicMarkdownUrl: "https://example.org/CV.md",
    repository: "https://example.org/internal",
  };
  function build(metadata) {
    compose(root, local, undefined, undefined, metadata);
    run(root, "tools/build.js", "--profile", local);
  }
  build(options);
  assert(!fs.existsSync(file("CV.md")));
  const publish = { ...options, publishMarkdown: true, publicRepositoryUrl: "https://example.org/repo",
    publicSections: [{ title: "Work", url: "https://example.org/repo/cv#work" }] };
  build(publish);
  for (const name of ["CV.md", "index.md"])
    assert.deepEqual(fs.readFileSync(file(name)), fs.readFileSync(path.join(local, "CV.md")));
  assert.match(read("llms.txt"), /https:\/\/cv.example.org\/CV.md/);
  assert.match(read("llms.txt"), /repo\/cv#work/);
  assert.doesNotMatch(read("llms.txt"), /internal/);
  assert.throws(() => build({ ...publish, publicSections: [{ title: "Test", url: "file:///tmp/x#x" }] }), /public section/);
  assert.throws(() => build({ ...options, publishMarkdown: "false" }), /boolean/);
  build({});
  for (const name of ["CV.md", "index.md", "llms.txt"]) assert(!fs.existsSync(file(name)));
});

test("the selected biography cannot be inside the generated destination, even via symlinks", t => {
  const root = workspace(t);
  const local = path.join(root, "public");
  fs.mkdirSync(local);
  const file = path.join(local, "CV.md");
  fs.writeFileSync(file, "# Source");
  compose(root, local);
  const alias = path.join(root, "..", "alias");
  fs.symlinkSync(local, alias, "dir");
  for (const folder of [local, alias]) {
    assert.throws(() => run(root, "tools/build.js", "--profile", folder), /overlap/);
    assert.equal(fs.readFileSync(file, "utf8"), "# Source");
  }
  assert.deepEqual(fs.readdirSync(local), ["CV.md"]);
});

test("owner builds keep custom Apache settings and remove managed rules on opt-out", t => {
  const root = workspace(t);
  const local = path.join(root, "tests/fixtures");
  const config = path.join(root, "site/.htaccess");
  const options = {
    publicSiteUrl: "https://cv.example.org/", publicMarkdownUrl: "https://example.org/CV.md",
    publishMarkdown: true, apacheDiscovery: true,
  };
  function build(metadata) {
    compose(root, local, undefined, undefined, metadata);
    run(root, "tools/build.js", "--owner", "--profile", local);
  }
  build(options);
  const rules = fs.readFileSync(config, "utf8");
  assert.match(rules, /Vary Accept/);
  assert.match(rules, /CV\.md.*alternate.*llms\.txt.*describedby/);
  assert.match(rules, /cv\/designs\/compacto-verde/);
  build({ apacheDiscovery: true });
  assert(!fs.existsSync(config));
  build(options);
  fs.appendFileSync(config, "DirectoryIndex index.html\n");
  const edited = fs.readFileSync(config, "utf8");
  for (const settings of [options, {}]) {
    assert.throws(() => build(settings), /edited Apache/);
    assert.equal(fs.readFileSync(config, "utf8"), edited);
  }
  fs.writeFileSync(config, "# Custom");
  assert.throws(() => build(options), /existing Apache rules/);
  assert.equal(fs.readFileSync(config, "utf8"), "# Custom");
});

test("release verification rejects stale or unapproved public biography files", t => {
  const { checkDiscovery } = require("../../tools/ci/check-discovery");
  const { readComposition } = require("../../src/sources/composition");
  const root = workspace(t);
  const local = path.join(root, "tests/fixtures");
  const site = path.join(root, "site");
  compose(root, local, undefined, undefined, {
    publicSiteUrl: "https://cv.example.org/", publicMarkdownUrl: "https://example.org/CV.md", publishMarkdown: true,
  });
  run(root, "tools/build.js", "--owner", "--profile", local);
  const composition = readComposition(path.join(root, ".generated"), fs.readFileSync(path.join(local, "CV.md")));
  checkDiscovery(site, composition);
  fs.appendFileSync(path.join(site, "CV.md"), "edited");
  assert.throws(() => checkDiscovery(site, composition), /Stale public file/);
  assert.throws(() => checkDiscovery(site, { ...composition, source: {} }), /Unexpected public file/);
});

test("release verification catches replaced and stale managed rules but allows custom configurations", t => {
  const { checkDiscovery } = require("../../tools/ci/check-discovery");
  const { readComposition } = require("../../src/sources/composition");
  const { downloadFiles } = require("../../tools/build");
  const root = workspace(t);
  const local = path.join(root, "tests/fixtures");
  const site = path.join(root, "site");
  compose(root, local, undefined, undefined, {
    publicSiteUrl: "https://cv.example.org/", publicMarkdownUrl: "https://example.org/CV.md",
    publishMarkdown: true, apacheDiscovery: true,
  });
  run(root, "tools/build.js", "--owner", "--profile", local);
  const composition = readComposition(path.join(root, ".generated"), fs.readFileSync(path.join(local, "CV.md")));
  const check = () => checkDiscovery(site, composition, downloadFiles(composition.profile.pdf || "CV.pdf"));
  check();
  composition.source.apacheDiscovery = false;
  assert.throws(check, /Unexpected managed Apache/);
  fs.writeFileSync(path.join(site, ".htaccess"), "# Custom");
  check();
  composition.source.apacheDiscovery = true;
  assert.throws(check, /Incorrect Apache/);
});
