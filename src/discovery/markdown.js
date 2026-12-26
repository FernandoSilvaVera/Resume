const fs = require("node:fs");
const path = require("node:path");

function label(value) {
  return value.replace(/\s+/g, " ").replace(/[\\[\]]/g, "\\$&");
}

function directory(profile, links, sections = []) {
  if (!links.index) return;
  const es = profile.locale !== "en";
  const lines = [
    "# " + label(profile.profile.name), "", "> " + label([profile.profile.position, profile.profile.specialty].filter(Boolean).join(" · ")), "",
    "## CV", "",
    `- [${es ? "Biografía completa" : "Full biography"}](<${links.markdown.href}>)`,
    `- [${es ? "Fuente original" : "Original source"}](<${links.original.href}>)`,
  ];
  if (links.repository)
    lines.push(`- [${es ? "Repositorio" : "Repository"}](<${links.repository.href}>)`);
  if (!Array.isArray(sections)) throw new Error("Expected publicSections to be a list.");
  if (sections.length) lines.push("", es ? "## Secciones" : "## Sections", "");
  for (const section of sections) {
    const { title, url } = section;
    const target = typeof url === "string" && URL.canParse(url) && new URL(url);
    if (!target || target.protocol !== "https:" || target.username || target.password ||
        !target.hash || /[?\s\\]/.test(url) || typeof title !== "string" || !title.trim())
      throw new Error("Expected a public section title and HTTPS anchor.");
    lines.push(`- [${label(title)}](<${target.href}>)`);
  }
  return lines.join("\n") + "\n";
}

function publishMarkdown(folder, markdown, index) {
  for (const name of ["CV.md", "index.md", "llms.txt"]) {
    const file = path.join(folder, name);
    fs.rmSync(file, { force: true });
    if (index) fs.writeFileSync(file, name === "llms.txt" ? index : markdown, { flag: "wx" });
  }
}

module.exports = { directory, publishMarkdown };
