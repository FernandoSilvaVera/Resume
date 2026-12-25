const { text } = require("./html");

function tools(keys = [], labels) {
  if (!keys.length) return "";
  return `\n<ul class="tools" aria-label="${labels.stack}" data-tech="${text(keys.join(" "))}"></ul>\n`;
}

module.exports = { tools };
