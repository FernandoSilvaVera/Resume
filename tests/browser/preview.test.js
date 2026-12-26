// Exercise a fictional profile in a disposable copy. Never touch a user's local build.
const assert = require("node:assert/strict");
const test = require("node:test");
const { compose, example, testEnv, workspace, run, buildLongProfile } = require("../fixtures/workspace.cjs");
const { spawn } = require("node:child_process");
const { once } = require("node:events");
const { chromium } = require("playwright");
const { designs, colors } = require("../../src/core/appearance");

test("all CV variants, preview navigation and print ordering", async t => {
  const root = workspace(t);
  let browser, server;
  try {
    run(root, "tools/build.js", "--profile", "tests/fixtures");
    server = spawn(process.execPath, ["tools/serve.js"], {
      cwd: root, env: testEnv({ PORT: "0" }), stdio: ["ignore", "pipe", "inherit"]
    });
    const [address] = await once(server.stdout, "data", { signal: AbortSignal.timeout(10000) });
    const url = address.toString().trim();
    assert.match(url, /^http:\/\/127\.0\.0\.1:\d+\/$/);
    assert.equal((await fetch(url, { method: "HEAD" })).status, 200);
    for (const method of ["POST", "PUT", "PATCH", "DELETE"]) {
      const response = await fetch(url, { method });
      assert.equal(response.status, 405);
      assert.equal(response.headers.get("allow"), "GET, HEAD");
    }
    for (const route of ["profile", "save", "preview", "tests/fixtures/CV.md", ".generated/profile.json", ".generated/source.json", ".env"]) {
      assert.equal((await fetch(url + route)).status, 404);
    }
    assert.equal((await fetch(url + "CV.md")).status, 404);
    assert.equal((await fetch(url)).headers.get("link"), null);
    browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    page.on("response", r => { if (r.status() >= 400) errors.push(r.url()); });
    await page.addInitScript(() => { window.print = () => { window.printed = true; }; });
    const fixture = example();
    const count = Object.keys(require("../../src/structure/resume.json").main).reduce((sum, key) => sum + (fixture[key]?.length ?? 0), 0);
    for (const design of Object.keys(designs)) {
      for (const color of colors) {
        const query = new URLSearchParams({ design, color });
        await page.goto(url + "?" + query);
        await page.evaluate(() => document.fonts.ready);
        await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
        const firstColumn = page.locator(".columns > :first-child");
        const wide = !!designs[design].header;
        assert(await firstColumn.evaluateAll((nodes, wide) =>
          nodes.length > 0 && nodes.every(n => n.matches(wide ? "[data-sidebar]" : "[data-content]")), wide));
        await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
        assert(await firstColumn.evaluateAll(nodes => nodes.every(n => n.matches("[data-sidebar]"))));
        assert.equal(await page.locator("article").count(), count);
        const study = page.locator("[data-content] > section:last-of-type#education");
        assert.deepEqual(await study.locator(".institution").allTextContents(), ["Example College"]);
        assert.deepEqual(await study.locator(".dates").allTextContents(), ["Sep 2018 – Jun 2020"]);
        assert.equal(await page.locator("html").getAttribute("data-design"), design);
        assert.equal(await page.locator("html").getAttribute("data-color"), color);
        for (const width of [320, 390, 1240]) {
          await page.setViewportSize({ width, height: 840 });
          assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
            [design, color, width].join(" "));
        }
        await page.locator(".download").click();
        assert(await page.evaluate(() => window.printed));
      }
    }
    await page.goto(url + "comparar.html");
    await page.locator("#design").selectOption("tecnico");
    await page.locator("#color").selectOption("verde");
    await page.locator("#phone").click();
    const frame = page.frameLocator("iframe");
    await frame.locator("html[data-design=tecnico][data-color=verde] article").first().waitFor();
    assert.equal(await frame.locator("body").evaluate(el => el.clientWidth), 390);
    assert.match(await page.locator("#open").getAttribute("href"), /design=tecnico&color=verde/);

    await page.locator("#browse").click();
    assert.equal(await page.locator(".template").count(), Object.keys(designs).length);
    assert.equal(await page.locator(".swatches button").count(), colors.length);
    await page.locator('button[value="azul"]').click();
    for (const width of [320, 1240]) {
      await page.setViewportSize({ width, height: 840 });
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
    const card = page.locator('[data-key="editorial"]');
    await card.frameLocator("iframe").locator("html[data-design=editorial][data-color=azul] article").first().waitFor();
    await card.click();
    await page.locator("#design").waitFor();
    assert.equal(await page.locator("#design").inputValue(), "editorial");
    assert.equal(await page.locator("#color").inputValue(), "azul");

    // A compact skills sidebar should not force a second sheet just for education.
    Object.assign(fixture.contact, { phone: "+1 202 555 0100", linkedin: "https://linkedin.com/in/example" });
    fixture.technologies = {
      languages: ["javascript", "python", "php", "go"],
      "ai-agents": ["codex", "claude", "opencode", "codex-cli"],
      orchestration: ["agent-skills", "mcp", "rag", "subagents"],
    };
    fixture.professionalExperience.push({ company: "Example", position: "Developer" });
    compose(root, undefined, fixture, undefined, { publicMarkdownUrl: "https://example.org/CV.md", publicSiteUrl: "https://cv.example.org/" });
    run(root, "tools/build.js", "--profile", "tests/fixtures");
    for (const design of Object.keys(designs)) {
      await page.goto(url + "?design=" + design);
      await page.evaluate(() => document.fonts.ready);
      for (const media of ["screen", "print"]) {
        await page.emulateMedia({ media });
        await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
        assert.equal(await page.locator(".sheet").count(), 1, design + " " + media);
        assert.equal(await page.locator("#perfil .study-period").count(), 1);
        const bounds = selector => page.locator("#perfil " + selector).evaluate(el => {
          const { top, bottom } = el.getBoundingClientRect();
          return { top, bottom };
        });
        const contacts = await bounds(".contacts");
        const skills = await bounds(".featured-skills");
        const highlights = await page.locator("#perfil .distinction").evaluateAll(items =>
          items.map(item => item.getBoundingClientRect().toJSON())
        );
        assert.equal(highlights.length, fixture.highlights.length);
        for (const card of highlights) {
          assert(card.top >= contacts.bottom && card.bottom <= skills.top, design + " " + media);
        }
      }
      await page.emulateMedia({ media: "screen" });
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(url + "?design=actual");
    await page.evaluate(() => document.fonts.ready);
    const top = selector => page.locator(selector).first().evaluate(el => el.getBoundingClientRect().top);
    assert(await top("article") < await top(".featured-skills"));
    assert(await top("article") < await top(".distinction"));

    const expected = buildLongProfile(root, undefined, { publicMarkdownUrl: "https://example.org/CV.md", publicSiteUrl: "https://cv.example.org/", publishMarkdown: true });
    const home = await fetch(url);
    assert.match(home.headers.get("link"), /CV.md.*alternate.*llms.txt/);
    assert.equal(home.headers.get("vary"), "Accept");
    const plain = await fetch(url, { headers: { Accept: "text/markdown" } });
    assert.match(plain.headers.get("content-type"), /^text\/markdown/);
    const bytes = await plain.text();
    for (const route of ["CV.md", "index.md", "cv.md"])
      assert.equal(await (await fetch(url + route)).text(), bytes);
    const optOut = await fetch(url, { headers: { Accept: "text/markdown;q=0, text/html" } });
    assert.match(optOut.headers.get("content-type"), /^text\/html/);
    for (const design of Object.keys(designs)) {
      await page.goto(url + "?design=" + design);
      await page.evaluate(() => document.fonts.ready);
      assert(await page.locator(".sheet").count() > 1);
      if (design === "actual") assert.equal(await page.locator(".sheet").count(), 3);
      await page.setViewportSize({ width: 1240, height: 900 });
      for (const media of ["screen", "print"]) {
        await page.emulateMedia({ media });
        const portraits = await page.locator(".sheet").evaluateAll(sheets => sheets.map(sheet => {
          const pic = sheet.querySelector("[data-portrait]").getBoundingClientRect();
          return [pic.width, pic.height, Math.round(pic.top - sheet.getBoundingClientRect().top)];
        }));
        assert.ok(portraits[0][0] > 0);
        for (const size of portraits.slice(1)) assert.deepEqual(size, portraits[0], design + " " + media);
      }
      await page.emulateMedia({ media: "screen" });
      assert.equal(await page.locator(".print-site").isVisible(), false);
      assert.equal(await page.locator(".agent-link").count(), 0);
      assert.equal(await page.locator("#perfil .featured-skills li").count(), 11, design);
      if (["compacto", "tecnico"].includes(design)) {
        const readable = await page.locator(".study-period").evaluate(date =>
          getComputedStyle(date).color === getComputedStyle(date.parentElement).color
        );
        assert(readable, design + " study dates must inherit the sidebar foreground");
      }
      if (design === "panoramico") {
        for (const media of ["print", "screen"]) {
          await page.emulateMedia({ media });
          const readable = await page.locator(".sidebar-details .skills li").evaluateAll(items =>
            items.length > 0 && items.every(item =>
              getComputedStyle(item).color === getComputedStyle(document.querySelector(".work p")).color)
          );
          assert(readable, "Panoramic skill labels need the body text color in " + media);
        }
      }
      const ids = () => page.locator("article").evaluateAll(items => items.map(el => el.id));
      const sequence = await ids();
      for (const width of [320, 390, 1240]) {
        await page.setViewportSize({ width, height: 840 });
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
          [design, width].join(" "));
        if (design === "tecnico" && width < 831) {
          const readable = await page.locator(".skills li").evaluateAll(items =>
            items.every(item => getComputedStyle(item).color === getComputedStyle(document.querySelector(".work p")).color)
          );
          assert(readable, "Mobile technical skills should use the body text color");
        }
      }
      await page.pdf({ preferCSSPageSize: true, printBackground: true });
      await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
      assert.deepEqual(await ids(), sequence);
      assert.equal(await page.locator("#education").count(), 1);
      assert.equal(await page.locator("[data-sidebar] .study-period").textContent(), "Sep 2018 – Jun 2020");
      assert.equal(await page.locator("[data-portrait]").count(), await page.locator(".sheet").count());
      assert.deepEqual(sequence.filter(id => id.startsWith("job-")), expected);
      assert.equal(await page.locator("#perfil #stack .skills > div").count(), 2);
      assert.equal(await page.locator(".sidebar-details .skills > div").count(), 2);
    }
    fixture.technologies = { languages: ["go"], frontend: ["react"] };
    fixture.competencies = { languages: ["negotiation", "leadership"], frontend: ["training", "leadership"] };
    compose(root, undefined, fixture);
    run(root, "tools/build.js", "--profile", "tests/fixtures");
    for (const design of Object.keys(designs)) {
      await page.goto(url + "?design=" + design);
      await page.evaluate(() => document.fonts.ready);
      for (const [media, width] of [["print", 1240], ["screen", 1240], ["screen", 320]]) {
        await page.setViewportSize({ width, height: 900 });
        await page.emulateMedia({ media });
        const readable = await page.locator(".skills > div").evaluateAll(groups =>
          groups.length === 2 && groups.every(row => {
            const color = getComputedStyle(row.querySelector(".tools li")).color;
            const items = row.querySelectorAll(".competencies li");
            return items.length === 2 && [...items].every(item =>
              getComputedStyle(item).color === color && item.scrollWidth <= item.clientWidth + 1);
          }));
        assert(readable, design + " competency contrast and width in " + media + " at " + width);
        if (design === "panoramico" && width === 1240) {
          const left = await page.locator(".skill-details .skills ul").evaluateAll(lists =>
            lists.map(list => list.getBoundingClientRect().left));
          assert.equal(left.length, 2);
          assert.equal(left[0], left[1], "mixed lists should share the value column");
        }
      }
    }
    delete fixture.competencies;
    fixture.technologies = { tools: ["figma", "shopify", "git"] };
    compose(root, undefined, fixture);
    run(root, "tools/build.js", "--profile", "tests/fixtures");
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(url + "?design=actual");
    await page.evaluate(() => document.fonts.ready);
    const clear = await page.locator(".skill-details li").evaluateAll(items => {
      const button = document.querySelector(".download").getBoundingClientRect();
      return items.length === 3 && items.every(item => {
        const range = document.createRange();
        range.selectNodeContents(item);
        return range.getBoundingClientRect().right <= button.left;
      });
    });
    assert(clear, "Mobile skills must stay clear of the floating download button");
    assert.deepEqual(errors, []);
  } finally {
    server?.kill();
    await browser?.close();
  }
});
