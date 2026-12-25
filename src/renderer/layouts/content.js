const { timeline } = require("../components/timeline");

function content(sections, image, labels) {
  const ids = new Set(["perfil", "stack", "education", "about", "cv-icons"]);
  function id(value) {
    if (!value) return "";
    if (!/^[a-z][a-z0-9-]*$/.test(value) || ids.has(value))
      throw new Error("Invalid or duplicate ID " + value);
    ids.add(value);
    return ` id="${value}"`;
  }
  const context = { image, labels, id };
  return sections.filter(section => section.items.length)
    .map(section => timeline(section, context))
    .join("\n");
}

module.exports = { content };
