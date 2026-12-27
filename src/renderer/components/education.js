const { localizedLabel } = require("../../catalog/labels");
const defaults = require("../../catalog/sections.json").education;
const { icon } = require("../shared/icons");
const { organizationLogo } = require("../shared/companies");
const { text } = require("../shared/html");
const { link } = require("../shared/links");
const { period } = require("../shared/period");

function education(section, { id, labels, image }) {
  const title = localizedLabel(defaults, labels.locale);
  function qualification(item) {
    const dates = period(item, labels.locale);
    const logo = organizationLogo(item, image);
    const heading = item.url ? link(item.url, text(item.title)) : text(item.title);
    return `<div class="qualification"${id(item.id)}>
    <b>${item.institution ? "" : logo}${heading}</b>
    ${item.institution ? `<p class="muted">${logo}${text(item.institution)}</p>` : ""}
    ${dates ? `<span class="study-period">${text(dates)}</span>` : ""}
    ${item.description ? `<p>${text(item.description)}</p>` : ""}
  </div>`;
  }
  return `<div class="group education"${id(section.id)}>
  <div class="cap">${icon(defaults.icon)}${text(title)}</div>
  ${section.items.map(qualification).join("\n")}
</div>`;
}

module.exports = { education };
