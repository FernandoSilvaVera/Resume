const { text } = require("../shared/html");
const { link } = require("../shared/links");
const { tools } = require("../shared/tools");

function timelineEntry(item, { image, labels, id }) {
  const logo = item.logo
    ? `<img src="${image(item.logo)}" width="18" height="18" alt="" />`
    : item.initials
      ? `<span class="monogram" aria-hidden="true">${text(item.initials)}</span>`
      : "";
  const label = text(item.title);
  const title = `<h3>${item.url ? link(item.url, label) : label}</h3>`;
  const employer = item.company
    ? `<div class="company">${logo}<span class="company-name">${text(item.company)}</span></div>`
    : title;
  return `<article${id(item.id)}>
  <div class="employer">
    ${employer}
    ${item.sector ? `<span class="sector" data-sector="${text(item.sector)}"></span>` : ""}
    ${item.dates ? `<span class="dates">${text(item.dates)}</span>` : ""}
  </div>
  <div class="work">
    ${item.company ? title : ""}
    ${item.description ? `<p>${text(item.description)}</p>` : ""}
    ${item.achievements ? "<ul>" + item.achievements.split("\n").map(line => "<li>" + text(line) + "</li>").join("") + "</ul>" : ""}${tools(item.tech, labels)}
  </div>
</article>`;
}

module.exports = { timelineEntry };
