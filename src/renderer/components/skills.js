const { text } = require("../shared/html");
const { group } = require("../shared/group");
const { tools } = require("../shared/tools");
const { localizedLabel } = require("../../catalog/labels");
const technologyGroups = require("../../catalog/technology-groups.json");

function skills(items = [], labels) {
  function skillGroup(items, className, id) {
    const rows = items
      .map(item => {
        const label = item.label ?? localizedLabel(technologyGroups[item.group], labels.locale);
        return `<div><b>${text(label)}</b>${tools(item.tech, labels)}</div>`;
      })
      .join("");
    return group(labels.stack, rows && `<div class="skills">${rows}</div>`, className, id);
  }
  const featured = skillGroup(items.filter(item => item.featured), "featured-skills", "stack");
  const details = skillGroup(items.filter(item => !item.featured), "skill-details", featured ? "" : "stack");
  return { featured, details };
}

module.exports = { skills };
