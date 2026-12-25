const { text } = require("../shared/html");
const { link } = require("../shared/links");
const { group } = require("../shared/group");
const { icon } = require("../shared/icons");

function markdownLink(url, labels) {
  if (url === undefined) return { alternate: "", contact: "" };
  const target = typeof url === "string" && URL.canParse(url) && new URL(url);
  if (!target || target.protocol !== "https:" || target.username || target.password ||
      target.search || target.hash || /\s/.test(url)) {
    throw new Error("Expected a public Markdown HTTPS URL without credentials, query or fragment.");
  }
  const alternate = `<link rel="alternate" type="text/markdown" href="${text(target.href)}" title="${labels.markdown}" />`;
  const caption = `<span class="agent-screen">${labels.agentQuestion}<b>${labels.markdown} ↗</b></span>`
    + `<span class="agent-print">${labels.agentPrint}</span>`;
  return { alternate, contact: link(target.href, icon("terminal") + caption, "agent-link") };
}

function contacts(items = [], labels, agentLink) {
  const contactLinks = items
    .map((item) => link(item.url, icon(item.icon) + text(item.text)))
    .join("") + agentLink;
  return group(labels.contact, contactLinks && `<div class="contact">${contactLinks}</div>`, "contacts");
}

module.exports = { contacts, markdownLink };
