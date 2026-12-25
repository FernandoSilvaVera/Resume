const icons = require("../../catalog/icons.json");

function icon(key) {
  if (!key) return "";
  if (!Object.hasOwn(icons, key)) throw new Error("Unknown icon " + key);
  return icons[key];
}

module.exports = { icon };
