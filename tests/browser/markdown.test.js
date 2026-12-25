const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { spawn } = require("node:child_process");
const { once } = require("node:events");
const test = require("node:test");
const { chromium } = require("playwright");
const { testEnv, workspace } = require("../fixtures/workspace.cjs");
const { parseMarkdown, toMarkdown } = require("../../src/markdown/profile");

test("save one Markdown profile without changing activity, entries or the source on conflict", async t => {
  const cwd = workspace(t);
  const directory = path.resolve(cwd, "../profile-repo");
  fs.mkdirSync(directory);
  const file = path.join(directory, "CV.md");
  const profile = structuredClone(require("../../profiles/example/cv.json"));
  profile.sections[0].items[0].achievements = "One\nTwo";
  const activity = { start: "2025-01-05", counts: [3] };
  const initial = toMarkdown(profile, activity);
  fs.writeFileSync(file, initial);
  const server = spawn(process.execPath, ["tools/editor.js", "--profile", directory], {
    cwd, env: testEnv({ PORT: "0" }), stdio: ["ignore", "pipe", "inherit"],
  });
  t.after(() => server.kill());
  const [message] = await once(server.stdout, "data", { signal: AbortSignal.timeout(10000) });
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  t.after(() => browser.close());
  const page = await browser.newPage();
  page.setDefaultTimeout(7500);
  await page.goto(message.toString().trim());
  await page.frameLocator("iframe").locator(".calendar-grid").waitFor();
  await page.locator('[name="name"]').fill("Casey Example");
  await page.locator("#save").click();
  await page.getByText("Saved locally", { exact: true }).waitFor();
  assert.deepEqual(parseMarkdown(fs.readFileSync(file, "utf8")),
    { profile: { ...profile, name: "Casey Example" }, activity });
  assert.equal(fs.readFileSync(path.join(directory, "CV.backup.md"), "utf8"), initial);
  fs.writeFileSync(file, initial);
  await page.locator('[name="role"]').fill("Designer");
  await page.locator("#save").click();
  await page.getByText(/changed on disk/).waitFor();
  assert.equal(fs.readFileSync(file, "utf8"), initial);
  assert(!fs.existsSync(path.join(directory, "cv.json")));
});
