const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { spawn } = require("node:child_process");
const { once } = require("node:events");
const { chromium } = require("playwright");
const { testEnv, workspace, run } = require("../fixtures/workspace.cjs");

test("portable editor previews drafts and saves validated changes only", async t => {
  const root = workspace(t);
  run(root, "src/export/starter.js");
  const cwd = path.join(root, "starter");
  const file = path.join(cwd, "profiles/local/CV.md");
  fs.copyFileSync(path.join(cwd, "profiles/example/CV.md"), file);
  const initial = fs.readFileSync(file, "utf8");
  const server = spawn(process.execPath, ["tools/editor.js"], {
    cwd, env: testEnv({ PORT: "0" }), stdio: ["ignore", "pipe", "inherit"],
  });
  t.after(() => server.kill());
  const [message] = await once(server.stdout, "data", { signal: AbortSignal.timeout(10000) });
  const url = message.toString().trim();
  assert.match(url, /^http:\/\/127\.0\.0\.1:\d+\/$/);
  const post = { method: "POST", headers: {
    origin: "https://example.org", "x-resume-editor": "1", "content-type": "application/json",
  }};
  assert.equal((await fetch(url + "save", post)).status, 403);
  assert.equal((await fetch(url + "profile")).status, 404);
  assert.equal((await fetch(url + "profiles/local/CV.md")).status, 404);

  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  t.after(() => browser.close());
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.setDefaultTimeout(7500);
  await page.goto(url);
  const frame = page.frameLocator("iframe");
  await frame.locator("article").first().waitFor();
  await page.locator('[name="name"]').fill(" ");
  await page.getByRole("alert").waitFor();
  assert(await page.locator("#save").isDisabled());
  await page.locator('[name="name"]').fill("Vega Example");
  await page.locator('[name="design"]').selectOption("tecnico");
  await page.locator('[name="color"]').selectOption("azul");
  await frame.locator("html[data-design=tecnico][data-color=azul] .name").filter({hasText: "Vega Example"}).waitFor();
  await page.locator("#mode").click();
  assert.equal(await frame.locator("body").evaluate(node => node.clientWidth), 390);
  await page.locator('[data-tab="sidebar"]').click();
  await page.getByText("Development", { exact: true }).click();
  await page.locator("details[open] select").selectOption("php");
  await page.locator('[data-tab="sections"]').click();
  await page.getByText("Work experience", { exact: true }).click();
  await page.getByText("Atlas Example", { exact: true }).click();
  await page.locator('details[open] details[open] input[name="title"]').fill("Designer");
  await frame.getByText("Designer", { exact: true }).waitFor();
  assert.equal(fs.readFileSync(file, "utf8"), initial);
  await page.locator("#save").click();
  await page.getByText("Saved locally", { exact: true }).waitFor();
  const saved = require("../../src/markdown/profile").parseMarkdown(fs.readFileSync(file, "utf8")).profile;
  assert.equal(saved.name, "Vega Example");
  assert(saved.skills[0].tech.includes("php"));
  assert.equal(saved.sections[0].items[0].title, "Designer");
  assert.equal(fs.readFileSync(path.join(cwd, "profiles/local/CV.backup.md"), "utf8"), initial);
  assert.match(fs.readFileSync(path.join(cwd, "public/index.html"), "utf8"), /Vega Example/);
  assert(!fs.existsSync(path.join(cwd, "public/editor.js")));
  // Force a late error after the index has been replaced. Neither version may be lost.
  const index = path.join(cwd, "public/index.html");
  const preview = path.join(cwd, "public/comparar.html");
  const before = fs.readFileSync(index, "utf8");
  const current = fs.readFileSync(file, "utf8");
  fs.renameSync(preview, preview + ".saved");
  fs.mkdirSync(preview);
  const failed = await page.evaluate(async ({ current, saved }) => {
    const response = await fetch("/save", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Resume-Editor": "1" },
      body: JSON.stringify({ original: current, profile: { ...saved, name: "Rejected edit" } }),
    });
    return response.status;
  }, { current, saved });
  assert.equal(failed, 400);
  assert.equal(fs.readFileSync(index, "utf8"), before);
  assert.equal(fs.readFileSync(file, "utf8"), current);
  assert.equal(fs.readFileSync(path.join(cwd, "profiles/local/CV.backup.md"), "utf8"), initial);
  fs.rmdirSync(preview);
  fs.renameSync(preview + ".saved", preview);
  const tab = page.waitForEvent("popup");
  await page.locator("#gallery").click();
  const gallery = await tab;
  gallery.setDefaultTimeout(7500);
  await gallery.frameLocator("iframe").first().locator(".name").filter({hasText: "Vega Example"}).waitFor();
  await gallery.close();
  await page.setViewportSize({ width: 320, height: 800 });
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));

  await page.locator('[data-tab="profile"]').click();
  fs.writeFileSync(file, initial);
  await page.locator('[name="role"]').fill("Another role");
  await page.locator("#save").click();
  await page.getByText(/changed on disk/).waitFor();
  assert.equal(fs.readFileSync(file, "utf8"), initial);
  assert.deepEqual(errors, []);
});
