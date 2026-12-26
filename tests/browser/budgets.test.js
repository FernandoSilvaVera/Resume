const assert = require("node:assert/strict");
const test = require("node:test");
const { chromium } = require("playwright");
const { pathToFileURL } = require("node:url");
const { workspace, run, compose, example } = require("../fixtures/workspace.cjs");
const { measure } = require("../../src/pdf/measure");

test("line review uses A4 layout, respects continuations and keeps prose private", async t => {
  const root = workspace(t);
  const data = example();
  data.profile.summary = "Private summary ".repeat(30);
  const project = { name: "Example", description: "Private description ".repeat(10) };
  data.education[0].description = "Private study ".repeat(20);
  data.certifications = [{ name: "Course", description: "Private training" }];
  data.personalExperience = Array(14).fill(project);
  compose(root, undefined, data);
  run(root, "tools/build.js", "--profile", "tests/fixtures");
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.emulateMedia({ media: "print" });
  await page.goto(pathToFileURL(root + "/public/index.html").href);
  const report = await measure(page);
  assert.ok(report.some(item => item.field === "summary" && item.limit === 3 && item.lines > item.limit));
  const jobs = report.filter(item => item.module === "experience" && item.field === "description");
  assert.deepEqual(jobs.map(row => row.limit), [3, 3]);
  assert.equal(report.filter(item => item.field === "language" && item.lines === 1).length, 2);
  assert.ok(report.every(row => Number.isInteger(row.lines) && row.lines > 0));
  const projects = report.filter(item => item.module === "projects" && item.field === "description");
  assert.equal(projects.length, 14);
  assert.ok(projects.at(-1).page > projects[0].page);
  const descriptions = report.filter(item => item.field === "description");
  assert.ok(descriptions.every(item => item.limit === 3));
  assert.deepEqual(new Set(descriptions.map(item => item.module)),
    new Set(["experience", "projects", "freelance", "certifications", "education"]));
  assert.doesNotMatch(JSON.stringify(report), /Private/);

  data.professionalExperience.push(data.professionalExperience[0]);
  compose(root, undefined, data);
  run(root, "tools/build.js", "--profile", "tests/fixtures");
  await page.reload();
  assert.equal(await page.locator(".qualification").count(), 1);
  const study = (await measure(page)).filter(item => item.module === "education" && item.field === "description");
  assert.equal(study.length, 1);
  assert.equal(study[0].limit, 3);
  assert.ok(study[0].lines > 3);
});

test("split featured and detail skills only when a second A4 sheet already exists", async t => {
  const root = workspace(t);
  const data = example();
  data.design = "actual";
  data.technologies.languages = ["python", "php"];
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  t.after(() => browser.close());
  const page = await browser.newPage();
  const url = pathToFileURL(root + "/public/index.html");
  for (const jobs of [1, 10]) {
    data.professionalExperience = Array(jobs).fill(data.professionalExperience[0]);
    compose(root, undefined, data);
    run(root, "tools/build.js", "--profile", "tests/fixtures");
    for (const media of ["screen", "print"]) {
      await page.emulateMedia({ media });
      await page.goto(url.href);
      await page.evaluate(() => document.fonts.ready);
      assert.equal(await page.locator(".sheet").count(), jobs === 1 ? 1 : 2);
      assert.equal(await page.locator("#perfil .featured-skills").count(), 1);
      const target = page.locator(".sheet").nth(jobs === 1 ? 0 : 1);
      assert.equal(await target.locator(".skill-details").count(), 1);
      assert.equal(await target.locator(".languages li").count(), 2);
    }
  }
});

test("Classic balances two pages without losing categories across print and mobile", async t => {
  const root = workspace(t);
  const data = example();
  data.design = "actual";
  data.technologies.languages = ["python", "php"];
  data.technologies.backend = ["laravel", "rest", "symfony", "fastapi"];
  data.technologies.devops = ["git", "docker"];
  data.professionalExperience = Array(10).fill(data.professionalExperience[0]);
  compose(root, undefined, data);
  run(root, "tools/build.js", "--profile", "tests/fixtures");
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 1240, height: 1100 } });
  await page.goto(pathToFileURL(root + "/public/index.html").href);
  await page.evaluate(() => document.fonts.ready);
  const expected = await page.locator(".skills li").allTextContents();
  assert.equal(await page.locator("[data-balance]").count(), 2);
  assert.equal(await page.locator(".sheet").count(), 2);
  const original = await page.locator(".skills > div > b").allTextContents();
  for (const width of [320, 390, 1240]) {
    await page.setViewportSize({ width, height: 1100 });
    for (const media of ["screen", "print"]) {
      await page.emulateMedia({ media });
      await page.evaluate(() => {
        window.dispatchEvent(new Event("beforeprint"));
        window.dispatchEvent(new Event("afterprint"));
      });
      assert.deepEqual(await page.locator(".skills li").allTextContents(), expected);
      assert.deepEqual(await page.locator(".skills > div > b").allTextContents(), original);
      assert.equal(await page.locator(".sheet").count(), 2);
      assert.equal(await page.locator("#stack").count(), 1);
    }
  }
  await page.setViewportSize({ width: 1240, height: 1100 });
  await page.emulateMedia({ media: "print" });
  // An oversized optional group must restore every moved category before fallback.
  await page.evaluate(() => {
    const giant = document.createElement("div");
    giant.style.width = "800px";
    giant.style.height = "1600px";
    document.querySelector(".sidebar-details").append(giant);
    window.dispatchEvent(new Event("beforeprint"));
  });
  assert.equal(await page.locator("[data-balance]").count(), 0);
  assert.deepEqual(await page.locator(".skills li").allTextContents(), expected);
  for (const [design, jobs] of [["actual", 1], ["actual", 25], ["compacto", 10]]) {
    data.design = design;
    data.professionalExperience = Array(jobs).fill(data.professionalExperience[0]);
    compose(root, undefined, data);
    run(root, "tools/build.js", "--profile", "tests/fixtures");
    await page.reload();
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.locator("[data-balance]").count(), 0);
    assert.deepEqual(await page.locator(".skills li").allTextContents(), expected);
  }
});
