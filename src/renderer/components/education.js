const { localizedLabel } = require("../../catalog/labels");
const defaults = require("../../catalog/sections.json").education;
const { icon } = require("../shared/icons");
const { text } = require("../shared/html");
const { link } = require("../shared/links");
const { period } = require("../shared/period");

function education(section, { id, labels }) {
  const title = section.title ?? localizedLabel(defaults, labels.locale);
  function qualification(item) {
    const dates = period(item, labels.locale);
    return `<div class="qualification"${id(item.id)}>
    <b>${item.url ? link(item.url, text(item.title)) : text(item.title)}</b>
    ${item.institution ? `<p class="muted">${text(item.institution)}</p>` : ""}
    ${dates ? `<span class="study-period">${text(dates)}</span>` : ""}
    ${item.description ? `<p>${text(item.description)}</p>` : ""}
  </div>`;
  }
  return `<div class="group education"${id(section.id)}>
  <div class="cap"${id(section.headingId)}>${icon(section.icon ?? defaults.icon)}${text(title)}</div>
  ${section.items.map(qualification).join("\n")}
</div>`;
}

module.exports = { education };
