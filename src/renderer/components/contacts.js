const { text } = require("../shared/html");
const { link } = require("../shared/links");
const { group } = require("../shared/group");
const { icon } = require("../shared/icons");

function contacts(items = [], labels, site) {
  let printed = false;
  const rows = items.map(({ url, icon: key, text: label }) => {
    const isSite = site && URL.canParse(url) && new URL(url).href === site.href;
    if (!isSite) return link(url, icon(key) + text(label));
    if (printed) return link(url, icon(key) + text(label), "screen-site");
    printed = true;
    const caption = label === site.host ? text(label)
      : `<span class="screen-site">${text(label)}</span><span class="print-site">${text(site.host)}</span>`;
    return link(url, icon(key) + caption);
  });
  if (site && !printed) rows.push(link(site.href, icon("website") + text(site.host), "print-site"));
  return group(labels.contact, rows.length ? `<div class="contact">${rows.join("")}</div>` : "",
    items.length ? "contacts" : "contacts print-site");
}

module.exports = { contacts };
