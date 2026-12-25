const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const { createHash } = require("node:crypto");
const { readComposition } = require("./composition");

const digest = data => createHash("sha256").update(data).digest("hex");
const markdown = "A biography with arbitrary headings.";
function fixture(t, profile = { name: "Alex", role: "Designer" }) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "resume-composition-"));
  t.after(() => fs.rmSync(dir, { force: true, recursive: true }));
  const save = (file, value) => fs.writeFileSync(path.join(dir, file), JSON.stringify(value));
  const source = { markdownSha256: digest(markdown), profileSha256: digest(JSON.stringify(profile)) };
  save("source.json", source);
  save("profile.json", profile);
  return { dir, source, save };
}

test("a composition is bound to the exact source and presentation", t => {
  const { dir, save } = fixture(t);
  assert.equal(readComposition(dir, markdown).profile.name, "Alex");
  assert.throws(() => readComposition(dir, markdown + "!"), /CV.md/);
  save("profile.json", { name: "Robin", role: "Developer" });
  assert.throws(() => readComposition(dir, markdown), /profile.json/);
});

test("incomplete inputs and invalid profile fields fail before rendering", t => {
  const { dir } = fixture(t, { role: "Designer" });
  assert.throws(() => readComposition(dir, markdown), /name/);
  fs.unlinkSync(path.join(dir, "source.json"));
  assert.throws(() => readComposition(dir, markdown), /cv-compose/);
});
