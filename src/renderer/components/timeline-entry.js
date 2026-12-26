const { text } = require("../shared/html");
const { link } = require("../shared/links");
const { period } = require("../shared/period");
const { tools } = require("../shared/tools");

function timelineEntry(item, { image, labels, id }) {
  const logo = item.logo
    ? `<img src="${image(item.logo)}" width="18" height="18" alt="" />`
    : item.initials
      ? `<span class="monogram" aria-hidden="true">${text(item.initials)}</span>`
      : "";
  const label = text(item.title);
  const heading = item.url ? link(item.url, label) : label;
  const dates = period(item, labels.locale);
  const organization = item.institution || item.company;
  const title = !organization && logo
    ? `<h3 class="company">${logo}${heading}</h3>`
    : `<h3>${heading}</h3>`;
  const nameClass = item.institution ? "institution" : "company-name";
  const employer = organization
    ? `<div class="company">${logo}<span class="${nameClass}">${text(organization)}</span></div>`
    : title;
  return `<article${id(item.id)}${item.end === null ? " data-current" : ""}>
  <div class="employer" role="group">
    ${employer}
    ${item.sector ? `<span class="sector" data-sector="${text(item.sector)}"></span>` : ""}
    ${dates ? `<span class="dates">${text(dates)}</span>` : ""}
  </div>
  <div class="work" role="group">
    ${organization ? title : ""}
    ${item.description ? `<p>${text(item.description)}</p>` : ""}
    ${item.achievements ? "<ul>" + item.achievements.split("\n").map(line => "<li>" + text(line) + "</li>").join("") + "</ul>" : ""}${tools(item.tech, labels)}
  </div>
</article>`;
}

module.exports = { timelineEntry };
