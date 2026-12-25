const { text } = require("../shared/html");
const { group } = require("../shared/group");

function languages(value, labels) {
  return group(labels.languages, text(value), "languages");
}

module.exports = { languages };
