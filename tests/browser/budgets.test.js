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
  data.personalExperience = Array(14).fill(project);
  compose(root, undefined, data);
  run(root, "tools/build.js", "--profile", "tests/fixtures");
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.emulateMedia({ media: "print" });
  await page.goto(pathToFileURL(root + "/public/index.html").href);
  const report = await measure(page);
  assert.ok(report.some(item => item.field === "summary" && item.lines > item.limit));
  const jobs = report.filter(item => item.module === "experience" && item.field === "description");
  assert.deepEqual(jobs.map(row => row.limit), [3, 2]);
  assert.equal(report.filter(item => item.field === "language" && item.lines === 1).length, 2);
  assert.ok(report.every(row => Number.isInteger(row.lines) && row.lines > 0));
  const projects = report.filter(item => item.module === "projects" && item.field === "description");
  assert.equal(projects.length, 14);
  assert.ok(projects.at(-1).page > projects[0].page);
  assert.equal(projects[0].limit, 3);
  assert.ok(projects.slice(1).every(item => item.limit === 2));
  assert.doesNotMatch(JSON.stringify(report), /Private/);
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
