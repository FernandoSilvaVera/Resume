const { text } = require("../shared/html");
const { link } = require("../shared/links");
const { group } = require("../shared/group");
const { icon } = require("../shared/icons");

function highlights(items = []) {
  return items.map((item) => {
    const title = `<b>${text(item.title)}</b>`;
    const detail = item.detail ? `<div>${title}<p>${text(item.detail)}</p></div>` : title;
    return group(item.label, link(item.url, icon(item.icon) + detail, "cert", "div"), "distinction");
  }).join("\n");
}

module.exports = { highlights };
