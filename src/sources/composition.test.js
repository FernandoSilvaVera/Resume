const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const { createHash } = require("node:crypto");
const { readComposition } = require("./composition");

const digest = data => createHash("sha256").update(data).digest("hex");
const markdown = "A biography with arbitrary headings.";
function fixture(t, profile = { profile: { name: "Alex", position: "Designer" } }) {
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
  assert.equal(readComposition(dir, markdown).profile.profile.name, "Alex");
  assert.throws(() => readComposition(dir, markdown + "!"), /CV.md/);
  save("profile.json", { profile: { name: "Robin", position: "Developer" } });
  assert.throws(() => readComposition(dir, markdown), /profile.json/);
});

test("incomplete inputs and invalid profile fields fail before rendering", t => {
  const { dir } = fixture(t, { profile: { position: "Designer" } });
  assert.throws(() => readComposition(dir, markdown), /name/);
  fs.unlinkSync(path.join(dir, "source.json"));
  assert.throws(() => readComposition(dir, markdown), /cv-compose/);
});

test("only verified activity enters the composition", t => {
  const { dir, source, save } = fixture(t);
  const daily = { start: "2025-01-05", counts: [1, 0], levels: "40" };
  function bind(value) {
    save("activity.json", value);
    save("source.json", { ...source, activitySha256: digest(JSON.stringify(value)) });
  }
  save("activity.json", daily);
  assert.equal(readComposition(dir, markdown).activity, undefined);
  bind(daily);
  assert.deepEqual(readComposition(dir, markdown).activity, daily);
  save("activity.json", {});
  assert.throws(() => readComposition(dir, markdown), /activity.json/);
  for (const change of [{ start: "2025-01-06" }, { start: "2025-02-30" },
    { counts: [-1] }, { levels: "3" }, { url: "javascript:alert(1)" }]) {
    bind({ ...daily, ...change });
    assert.throws(() => readComposition(dir, markdown), /calendar|levels/i);
  }
});
