const { text } = require("../shared/html");
const { link } = require("../shared/links");
const { group } = require("../shared/group");
const { icon } = require("../shared/icons");
const { localizedLabel } = require("../../catalog/labels");
const catalog = require("../../catalog/highlights.json");
const modes = require("../../catalog/work-modes.json");

function fields(item, locale) {
  const en = locale === "en";
  switch (item.type) {
    case "github-ranking":
      return ["Top " + item.percentile.toLocaleString(locale, { maximumFractionDigits: 10 }) + " %"];
    case "accreditation":
      return [item.name, [item.issuer, item.year].filter(Boolean).join(" · ")];
    case "freelance-projects":
      return [item.minimum + (en ? "+ projects" : "+ proyectos"), "Freelance"];
    case "availability":
      return [localizedLabel(modes[item.workMode], locale), item.noticeDays === undefined ? "" :
        en ? item.noticeDays + " days’ notice" : "Preaviso de " + item.noticeDays + " días"];
  }
}

function highlights(items = [], locale) {
  return Object.keys(catalog).flatMap(type => items.filter(item => item.type === type)).map(item => {
    const entry = catalog[item.type];
    const [name, detail] = fields(item, locale);
    const label = localizedLabel(entry, locale) + (item.type === "github-ranking" ? " · " + item.year : "");
    const title = "<b>" + text(name) + "</b>";
    const body = detail ? "<div>" + title + "<p>" + text(detail) + "</p></div>" : title;
    return group(label, link(item.url, icon(entry.icon) + body, "cert", "div"), "distinction");
  }).join("");
}

module.exports = { highlights };
