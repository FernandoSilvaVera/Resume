const { text } = require("../shared/html");
const { group } = require("../shared/group");
const { tools } = require("../shared/tools");
const { localizedLabel } = require("../../catalog/labels");
const technologyGroups = require("../../catalog/technology-groups.json");

const { icon } = require("../shared/icons");
const catalog = require("../../catalog/competencies.json");

function competencies(items, locale) {
  if (!items) return "";
  const rows = items.map(({ key, text: custom, icon: symbol }) => {
    const item = key && catalog[key];
    const label = item ? localizedLabel(item, locale) : custom;
    return `<li>${icon(symbol ?? item?.icon)}${text(label)}</li>`;
  });
  return `<ul class="competencies">${rows.join("")}</ul>`;
}

function skills(items = [], labels) {
  function skillGroup(items, className, id) {
    const rows = items
      .map(item => {
        const label = item.label ?? localizedLabel(technologyGroups[item.group], labels.locale);
        return `<div><b>${text(label)}</b>${tools(item.tech, labels)}${competencies(item.competencies, labels.locale)}</div>`;
      })
      .join("");
    const heading = items.some(item => item.competencies) ? labels.competencies : labels.stack;
    return group(heading, rows && `<div class="skills">${rows}</div>`, className, id);
  }
  const featured = skillGroup(items.filter(item => item.featured), "featured-skills", "stack");
  const details = skillGroup(items.filter(item => !item.featured), "skill-details", featured ? "" : "stack");
  return { featured, details };
}

module.exports = { skills };
