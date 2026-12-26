const budgets = require("../structure/line-budgets.json");

// Only geometry and stable module keys leave the browser. Never log CV content.
async function measure(page) {
  await page.evaluate(() => document.fonts.ready);
  return page.evaluate(limits => {
    const rows = [];
    const seen = new Map();
    document.querySelectorAll(".sheet").forEach((sheet, i) => {
      function record(el, field, module = "profile", entry = 1, limit = limits[field]) {
        if (!el || !el.textContent.trim()) return;
        const lineHeight = parseFloat(getComputedStyle(el).lineHeight);
        const lines = field === "badges"
          ? new Set(Array.from(el.children, item => item.offsetTop)).size
          : Math.round(el.getBoundingClientRect().height / lineHeight);
        rows.push({ page: i + 1, module, entry, field, lines, limit });
      }
      record(sheet.querySelector(".name"), "name");
      record(sheet.querySelector(".role"), "headline");
      record(sheet.querySelector(".bio"), "summary");
      sheet.querySelectorAll(".languages li").forEach((el, j) => record(el, "language", "languages", j + 1));
      for (const article of sheet.querySelectorAll("article")) {
        const section = article.closest("section");
        const key = section.dataset.continues || section.id;
        const index = (seen.get(key) || 0) + 1;
        seen.set(key, index);
        const limit = key === "experience" && article.hasAttribute("data-current") ? limits.currentRole :
          key === "projects" && index === 1 ? limits.leadProject : limits.description;
        record(article.querySelector(".company-name"), "company", key, index);
        record(article.querySelector("h3"), "position", key, index);
        record(article.querySelector(".sector"), "sector", key, index);
        record(article.querySelector(".dates"), "dates", key, index);
        record(article.querySelector(".work p"), "description", key, index, limit);
        record(article.querySelector(".work .tools"), "badges", key, index);
      }
    });
    return rows;
  }, budgets);
}

module.exports = { measure };
