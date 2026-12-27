const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const test = require("node:test");
const { chromium } = require("playwright");
const { workspace, run } = require("../fixtures/workspace.cjs");

test("template settings stay local and mobile sizing stays out of print", async t => {
  const root = workspace(t);
  const css = path.join(root, "src/design-system");
  fs.appendFileSync(path.join(css, "tokens/tokens.css"), "\n:root { --name-size: 33px; }");
  fs.appendFileSync(path.join(css, "templates/classic/settings.css"), `
    :root { --name-size: 39px; --font-heading: serif; }
    @container cv (max-width: 830px) { .sheet { --name-size: 21px; } }
  `);
  // A minimal template inherits the shared values without a settings file.
  const dir = path.join(css, "templates/plain");
  fs.mkdirSync(dir);
  fs.writeFileSync(path.join(dir, "template.json"), JSON.stringify({
    id: "plain", color: "verde", title: { en: "Plain", es: "Simple" },
  }));
  fs.writeFileSync(path.join(dir, "layout.css"), "");
  run(root, "tools/build.js", "--profile", "tests/fixtures");

  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 840 } });
  const url = pathToFileURL(path.join(root, "public/index.html"));
  const size = () => page.locator(".name").evaluate(el => getComputedStyle(el).fontSize);
  await page.goto(url.href + "?design=actual&color=azul");
  assert.equal(await size(), "21px");
  await page.emulateMedia({ media: "print" });
  assert.equal(await size(), "39px");
  assert.equal(await page.locator("h2").first().evaluate(el => getComputedStyle(el).fontFamily), "serif");
  await page.goto(url.href + "?design=plain&color=azul");
  assert.equal(await size(), "33px");
});
