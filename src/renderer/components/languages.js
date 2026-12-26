const { text } = require("../shared/html");
const { group } = require("../shared/group");
const { localizedLabel } = require("../../catalog/labels");
const names = require("../../catalog/languages.json");
const levels = require("../../catalog/language-levels.json");

function languages(items = [], labels) {
  const label = entry => text(localizedLabel(entry, labels.locale));
  const rows = items.map(({ language, level }) =>
    "<li>" + label(names[language]) + " · " + label(levels[level]) + "</li>");
  return group(labels.languages, rows.length ? "<ul>" + rows.join("") + "</ul>" : "", "languages");
}

module.exports = { languages };
