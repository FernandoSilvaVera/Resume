const { localizedLabel } = require("../../catalog/labels");
const sectionKinds = require("../../catalog/sections.json");
const { icon } = require("../shared/icons");
const { text } = require("../shared/html");
const { timelineEntry } = require("./timeline-entry");

function timeline(section, context) {
  const { labels, id } = context;
  const defaults = section.kind ? sectionKinds[section.kind] : {};
  const title = section.title ?? localizedLabel(defaults, labels.locale);
  const kind = section.kind ?? section.id;
  const variant = ["freelance", "education"].includes(kind) ? ` class="${kind}"` : "";
  return `<section${id(section.id)}${variant}>
  <h2${id(section.headingId)}>${icon(section.icon ?? defaults.icon)}${text(title)}</h2>
  <div class="timeline" data-entries>
    ${section.items.map(item => timelineEntry(item, context)).join("\n")}
  </div>
</section>`;
}

module.exports = { timeline };
