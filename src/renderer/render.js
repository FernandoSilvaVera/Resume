const fs = require("node:fs");
const path = require("node:path");
const icons = require("../catalog/icons.json");
const { renderTechnologies } = require("../catalog/labels");
const { designs, colors } = require("../core/appearance");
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
    if (!Object.hasOwn(fields, key)) throw new Error("Falta el campo " + key);
    return fields[key];
  });
}

function link(url, label, cls = "", tag = "span") {
  const attr = cls ? ` class="${cls}"` : "";
  if (!url) return `<${tag}${attr}>${label}</${tag}>`;
  if (!/^(https?:\/\/|mailto:|tel:|#[a-z])/i.test(url)) throw new Error("Enlace no válido");
  return `<a${attr} href="${text(url)}">${label}</a>`;
}

function icon(key) {
  if (!key) return "";
  if (!Object.hasOwn(icons, key)) throw new Error("Icono desconocido " + key);
  return icons[key];
}

function tools(keys = []) {
  if (!keys.length) return "";
  return `\n<ul class="tools" aria-label="Tecnologías" data-tech="${text(keys.join(" "))}"></ul>\n`;
}

function group(label, body, cls = "", id = "") {
  if (!body) return "";
  return `<div class="group${cls ? " " + cls : ""}"${id ? ' id="' + id + '"' : ""}>
  <div class="cap">${text(label)}</div>
  ${body}
</div>`;
}

function sidebar(profile) {
  const { contacts = [], highlights = [], skills = [], education, school, languages } = profile;
  const contactLinks = contacts
    .map((item) => link(item.url, icon(item.icon) + text(item.text)))
    .join("");
  const badges = highlights.map((item) => {
    const title = `<b>${text(item.title)}</b>`;
    const detail = item.detail ? `<div>${title}<p>${text(item.detail)}</p></div>` : title;
    return group(item.label, link(item.url, icon(item.icon) + detail, "cert", "div"), "distinction");
  });
  const stack = skills
    .map((item) => `<div><b>${text(item.label)}</b>${tools(item.tech)}</div>`)
    .join("");
  const degree = education ? `<p>${text(education)}</p>` : "";
  const institution = school ? `<p class="muted">${text(school)}</p>` : "";
  return {
    contacts: group(
      "Contacto",
      contactLinks && `<div class="contact">${contactLinks}</div>`,
      "contacts",
    ),
    highlights: badges.join("\n"),
    details: [
      group("Tecnologías", stack && `<div class="skills">${stack}</div>`, "", "stack"),
      group("Formación", degree + institution, "", "education"),
      group("Idioma", text(languages)),
    ].join(""),
  };
}

function sections(data, image) {
  const ids = new Set(["perfil", "stack", "education", "about", "cv-icons"]);
  function id(value) {
    if (!value) return "";
    if (!/^[a-z][a-z0-9-]*$/.test(value) || ids.has(value))
      throw new Error("Identificador no válido o repetido " + value);
    ids.add(value);
    return ` id="${value}"`;
  }
  function entry(item) {
    if (!item.title) throw new Error("Una experiencia necesita título");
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
    ${tools(item.tech)}
  </div>
</article>`;
  }
  return data
    .filter((section) => section.items?.length)
    .map((section) => {
      if (!section.id || !section.title) throw new Error("Una sección necesita id y title");
      return `<section${id(section.id)}${section.id === "freelance" ? ' class="freelance"' : ""}>
  <h2${id(section.headingId)}>${icon(section.icon)}${text(section.title)}</h2>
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

function render(profile, { image, contributions, pdf = "" } = {}) {
  const { name, role, specialty, photo, summary, design = "actual", color = "" } = profile;
  if (!name || !role) throw new Error("Faltan name o role");
  if (!Object.hasOwn(designs, design) || (color && !colors.includes(color)))
    throw new Error("Diseño o color desconocido");
  if (pdf && !/^[a-zA-Z0-9_-]+\.pdf$/.test(pdf)) throw new Error("Nombre de PDF no válido");
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
  const options = { design, color, pdf };
  const page = template("profile.html", {
    ...options,
    ...sidebar(profile),
    title: text(name + " | " + role + (specialty ? " · " + specialty : "")),
    name: text(name),
    role: text(role),
    summary: text(summary),
    specialty: specialty ? ` <em><span>· </span>${text(specialty)}</em>` : "",
    description: text(profile.description || summary || role),
    portrait: photo
      ? `<img src="${image(photo)}" alt="" />`
      : `<span class="initials">${text(initials)}</span>`,
    calendar: contributions ? calendar(contributions, link) : "",
    sections: sections(profile.sections || [], image),
  });
  const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#123d36"/><text x="32" y="43" font-size="32" font-family="sans-serif" font-weight="bold" text-anchor="middle" fill="white">${text(initials)}</text></svg>`;
  return {
    html: renderTechnologies(page).replace(/[ \t]+$/gm, ""),
    comparator: template("comparar.html", options),
    favicon,
  };
}

module.exports = { render };
