const { timeline } = require("../components/timeline");
const { education } = require("../components/education");

function content(sections, image, labels) {
  const ids = new Set(["perfil", "stack", "about", "cv-icons"]);
  function id(value) {
    if (!value) return "";
    if (!/^[a-z][a-z0-9-]*$/.test(value) || ids.has(value))
      throw new Error("Invalid or duplicate ID " + value);
    ids.add(value);
    return ` id="${value}"`;
  }
  const context = { image, labels, id };
  const visible = sections.filter(section => section.items.length);
  const study = visible.find(section => section.placement === "sidebar");
  const main = visible.filter(section => section !== study);
  return {
    sections: main.map(section => timeline(section, context)).join("\n"),
    education: study ? education(study, context) : "",
  };
}

module.exports = { content };
