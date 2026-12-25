const { text } = require("../shared/html");
const { link } = require("../shared/links");
const { group } = require("../shared/group");
const { icon } = require("../shared/icons");

function contacts(items = [], labels, site) {
  const website = site && !items.some(item => item.url === site.href)
    ? link(site.href, icon("website") + text(site.host), "print-site")
    : "";
  const contactLinks = items
    .map((item) => link(item.url, icon(item.icon) + text(item.text)))
    .join("") + website;
  return group(labels.contact, contactLinks && `<div class="contact">${contactLinks}</div>`, "contacts");
}

module.exports = { contacts };
