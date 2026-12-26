const { measure } = require("./measure");
const { chromium } = require("playwright");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const { execFileSync } = require("node:child_process");
const { pathToFileURL } = require("node:url");
const { designs, colors, resolve } = require("../core/appearance");
const owner = process.argv.includes("--owner");
const site = path.resolve(__dirname, owner ? "../../site" : "../../public");
const { select, load } = require("../sources/profile");
const pdf = owner ? load(select()).profile.pdf || "CV.pdf" : "CV.pdf";
const html = path.join(site, "index.html");

async function build() {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), "cv-"));
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH,
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1280, height: 940 },
    });
    await page.emulateMedia({ media: "print" });
    const raw = path.join(temp, "raw.pdf");
    async function openDesign(design, color) {
      const url = pathToFileURL(html);
      url.search = new URLSearchParams({ design, color });
      await page.goto(url.href);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForSelector(".sheet");
    }
    // Palettes only change colors. Check every layout before writing any downloads.
    let overflow = false;
    for (const design of Object.keys(designs)) {
      await openDesign(design, colors[0]);
      for (const row of await measure(page)) {
        if (row.lines <= row.limit) continue;
        console.warn("A4 review", design, "page", row.page, row.module, row.entry, row.field, row.lines, "lines vs", row.limit);
        if (row.field === "summary" || row.field === "description") overflow = true;
      }
    }
    if (overflow) throw new Error("A4 summary or description exceeds its limit. Revise the composition before export.");

    for (const design of Object.keys(designs)) {
      for (const color of colors) {
        const file = path.join(site, resolve({ design, color }, { pdf }).pdf);
        await openDesign(design, color);
        const count = await page.locator(".sheet").count();
        await page.pdf({
          path: raw,
          printBackground: true,
          preferCSSPageSize: true,
          tagged: true,
        });
        fs.mkdirSync(path.dirname(file), { recursive: true });
        execFileSync("python3", [
          path.join(__dirname, "enrich.py"),
          raw,
          path.join(temp, "cv.pdf"),
          html,
        ]);
        fs.copyFileSync(path.join(temp, "cv.pdf"), file);
        console.log(design, color, count);
      }
    }
    const output = require("../../tools/build");
    if (owner) {
      output.build(true);
    } else {
      const enable = name => fs.readFileSync(path.join(site, name), "utf8")
        .replace('data-pdf=""', 'data-pdf="CV.pdf"');
      output.publishPages(site, {
        html: enable("index.html").replace('href="cv/"', 'href="cv/CV.pdf"'),
        comparator: enable("comparar.html"),
      }, output.downloadFiles(pdf));
    }
  } finally {
    await browser.close();
    fs.rmSync(temp, { recursive: true, force: true });
  }
}
build().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
