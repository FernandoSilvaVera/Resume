const fs = require("node:fs");
const path = require("node:path");
const sectionKinds = require("../catalog/sections.json");
const { renderTechnologies, localizedLabel } = require("../catalog/labels");
const { calendar } = require("./components/calendar");
const { identity } = require("./components/identity");
const { markdownLink } = require("./components/contacts");
const { sidebar } = require("./layouts/sidebar");
const { text } = require("./shared/html");
const { link } = require("./shared/links");
const { icon } = require("./shared/icons");
const { tools } = require("./shared/tools");

function template(file, fields) {
  const html = fs.readFileSync(path.join(__dirname, "../web", file === "profile.html" ? "resume" : "preview", file), "utf8");
  return html.replace(/{{(\w+)}}/g, (_, key) => {
    if (!Object.hasOwn(fields, key)) throw new Error("Missing field " + key);
    return fields[key];
  });
}

function sections(data, image, labels) {
  const ids = new Set(["perfil", "stack", "education", "about", "cv-icons"]);
  function id(value) {
    if (!value) return "";
    if (!/^[a-z][a-z0-9-]*$/.test(value) || ids.has(value))
      throw new Error("Invalid or duplicate ID " + value);
    ids.add(value);
    return ` id="${value}"`;
  }
  function entry(item) {
    const logo = item.logo
      ? `<img src="${image(item.logo)}" width="18" height="18" alt="" />`
      : item.initials
        ? `<span class="monogram" aria-hidden="true">${text(item.initials)}</span>`
        : "";
    const title = `<h3>${linkTitle(item)}</h3>`;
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
  return data
    .filter((section) => section.items?.length)
    .map((section) => {
      const defaults = section.kind ? sectionKinds[section.kind] : {};
      const title = section.title ?? localizedLabel(defaults, labels.locale);
      return `<section${id(section.id)}${(section.kind ?? section.id) === "freelance" ? ' class="freelance"' : ""}>
  <h2${id(section.headingId)}>${icon(section.icon ?? defaults.icon)}${text(title)}</h2>
  <div class="timeline">
    ${section.items.map(entry).join("\n")}
  </div>
</section>`;
    })
    .join("\n");
}

function linkTitle(item) {
  return item.url ? link(item.url, text(item.title)) : text(item.title);
}

function render(profile, { image, contributions, pdf = "", publicMarkdownUrl } = {}) {
  require("../core/profile").validate(profile);
  const { design = "actual", color = "" } = profile;
  if (pdf && !/^[a-zA-Z0-9_-]+\.pdf$/.test(pdf)) throw new Error("Invalid PDF filename");
  const { favicon, ...header } = identity(profile, image);
  // Profiles created before locale support use Spanish labels.
  const locale = profile.locale ?? "es";
  const labels = {
    ...require("./labels.json")[locale],
    locale,
    stack: localizedLabel(sectionKinds.skills, locale),
    education: localizedLabel(sectionKinds.education, locale),
    languages: localizedLabel(sectionKinds.languages, locale),
  };
  const markdown = markdownLink(publicMarkdownUrl, labels);
  const options = { ...labels, design, color, pdf };
  const page = template("profile.html", {
    ...options,
    alternate: markdown.alternate,
    ...sidebar(profile, labels, markdown.contact),
    ...header,
    calendar: contributions ? calendar(contributions, link, locale) : "",
    sections: sections(profile.sections || [], image, labels),
  });
  return {
    html: renderTechnologies(page, locale).replace(/[ \t]+$/gm, ""),
    comparator: template("comparar.html", options),
    favicon,
  };
}

module.exports = { render };
