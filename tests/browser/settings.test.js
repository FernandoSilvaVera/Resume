const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const test = require("node:test");
const { chromium } = require("playwright");
const { workspace, run, compose, example } = require("../fixtures/workspace.cjs");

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

test("Classic symbol size does not depend on featured technology groups", async t => {
  const root = workspace(t);
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  t.after(() => browser.close());
  const page = await browser.newPage();
  const url = pathToFileURL(path.join(root, "public/index.html"));
  for (const featured of [false, true]) {
    const data = example();
    data.design = "actual";
    if (featured) data.technologies.languages = ["python", "php"];
    compose(root, undefined, data);
    run(root, "tools/build.js", "--profile", "tests/fixtures");
    for (const [media, width] of [["screen", 1240], ["screen", 390], ["print", 1240]]) {
      await page.setViewportSize({ width, height: 1200 });
      await page.emulateMedia({ media });
      await page.goto(url.href);
      await page.evaluate(() => document.fonts.ready);
      assert.equal(await page.locator("html[data-featured-skills]").count(), Number(featured));
      const sizes = await page.locator(".sheet :is(.tools,.company,.sector,.contact,.cap,h2) svg").evaluateAll(nodes =>
        nodes.map(node => {
          const box = node.getBoundingClientRect();
          return [box.width, box.height];
        }));
      assert.ok(sizes.length > 10);
      assert.ok(sizes.every(([width, height]) => width === 18 && height === 18),
        JSON.stringify({ featured, media, width, sizes }));
      if (media === "screen") assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    }
  }
});

test("Classic list and grid sidebar modes retain square symbols", async t => {
  const root = workspace(t);
  const data = example();
  data.design = "actual";
  data.technologies.languages = ["python", "php"];
  data.technologies.backend = ["laravel", "rest", "symfony", "fastapi"];
  data.professionalExperience = Array(10).fill(data.professionalExperience[0]);
  compose(root, undefined, data);
  run(root, "tools/build.js", "--profile", "tests/fixtures");
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 1240, height: 1200 } });
  await page.goto(pathToFileURL(path.join(root, "public/index.html")).href);
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await page.locator(".sheet").count(), 2);
  for (const media of ["screen", "print"]) {
    await page.emulateMedia({ media });
    // Exercise both supported CSS states independently of the balancing choice.
    for (const mode of ["list", "grid"]) {
      await page.locator(".sheet aside").evaluateAll((nodes, value) => {
        for (const node of nodes) node.dataset.balance = value;
      }, mode);
      const sizes = await page.locator(".skills .tools svg").evaluateAll(nodes => nodes.map(node => {
        const box = node.getBoundingClientRect();
        return [box.width, box.height];
      }));
      assert.ok(sizes.length > 10);
      assert.ok(sizes.every(([width, height]) => width === 18 && height === 18),
        JSON.stringify({ media, mode, sizes }));
    }
  }
});
