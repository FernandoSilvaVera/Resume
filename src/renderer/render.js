const fs = require("node:fs");
const path = require("node:path");
const icons = require("../catalog/icons.json");
const sectionKinds = require("../catalog/sections.json");
const technologyGroups = require("../catalog/technology-groups.json");
const { renderTechnologies, localizedLabel } = require("../catalog/labels");
const { calendar } = require("./calendar");

function text(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function template(file, fields) {
  const html = fs.readFileSync(path.join(__dirname, "../web", file === "profile.html" ? "resume" : "preview", file), "utf8");
  return html.replace(/{{(\w+)}}/g, (_, key) => {
    if (!Object.hasOwn(fields, key)) throw new Error("Missing field " + key);
    return fields[key];
  });
}

function link(url, label, cls = "", tag = "span") {
  const attr = cls ? ` class="${cls}"` : "";
  if (!url) return `<${tag}${attr}>${label}</${tag}>`;
  if (!/^(https?:\/\/|mailto:|tel:|#[a-z])/i.test(url)) throw new Error("Invalid link");
  return `<a${attr} href="${text(url)}">${label}</a>`;
}

function icon(key) {
  if (!key) return "";
  if (!Object.hasOwn(icons, key)) throw new Error("Unknown icon " + key);
  return icons[key];
}

function tools(keys = [], labels) {
  if (!keys.length) return "";
  return `\n<ul class="tools" aria-label="${labels.stack}" data-tech="${text(keys.join(" "))}"></ul>\n`;
}

function group(label, body, cls = "", id = "") {
  if (!body) return "";
  return `<div class="group${cls ? " " + cls : ""}"${id ? ' id="' + id + '"' : ""}>
  <div class="cap">${text(label)}</div>
  ${body}
</div>`;
}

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

function sidebar(profile, labels, agentLink) {
  const { contacts = [], highlights = [], skills = [], education, school, languages } = profile;
  const contactLinks = contacts
    .map((item) => link(item.url, icon(item.icon) + text(item.text)))
    .join("") + agentLink;
  const badges = highlights.map((item) => {
    const title = `<b>${text(item.title)}</b>`;
    const detail = item.detail ? `<div>${title}<p>${text(item.detail)}</p></div>` : title;
    return group(item.label, link(item.url, icon(item.icon) + detail, "cert", "div"), "distinction");
  });
  function skillGroup(items, className, id) {
    const rows = items
      .map(item => {
        const label = item.label ?? localizedLabel(technologyGroups[item.group], labels.locale);
        return `<div><b>${text(label)}</b>${tools(item.tech, labels)}</div>`;
      })
      .join("");
    return group(labels.stack, rows && `<div class="skills">${rows}</div>`, className, id);
  }
  const featured = skillGroup(skills.filter(item => item.featured), "featured-skills", "stack");
  const degree = education ? `<p>${text(education)}</p>` : "";
  const institution = school ? `<p class="muted">${text(school)}</p>` : "";
  return {
    contacts: group(
      labels.contact,
      contactLinks && `<div class="contact">${contactLinks}</div>`,
      "contacts",
    ),
    highlights: badges.join("\n"),
    featured,
    details: [
      skillGroup(skills.filter(item => !item.featured), "skill-details", featured ? "" : "stack"),
      group(labels.education, degree + institution, "", "education"),
      group(labels.languages, text(languages)),
    ].join(""),
  };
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
  const { name, role, specialty, photo, summary, design = "actual", color = "" } = profile;
  if (pdf && !/^[a-zA-Z0-9_-]+\.pdf$/.test(pdf)) throw new Error("Invalid PDF filename");
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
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
    title: text(name + " | " + role + (specialty ? " · " + specialty : "")),
    name: text(name),
    role: text(role),
    summary: text(summary),
    specialty: specialty ? ` <em><span>· </span>${text(specialty)}</em>` : "",
    description: text(profile.description || summary || role),
    portrait: photo
      ? `<img src="${image(photo)}" alt="" />`
      : `<span class="initials">${text(initials)}</span>`,
    calendar: contributions ? calendar(contributions, link, locale) : "",
    sections: sections(profile.sections || [], image, labels),
  });
  const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#123d36"/><text x="32" y="43" font-size="32" font-family="sans-serif" font-weight="bold" text-anchor="middle" fill="white">${text(initials)}</text></svg>`;
  return {
    html: renderTechnologies(page, locale).replace(/[ \t]+$/gm, ""),
    comparator: template("comparar.html", options),
    favicon,
  };
}

module.exports = { render };
