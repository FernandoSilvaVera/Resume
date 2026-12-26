const modules = require("../modules/presentation");
const fs = require("node:fs");
const path = require("node:path");
const sectionKinds = require("../catalog/sections.json");
const { renderTechnologies, localizedLabel } = require("../catalog/labels");
const { calendar } = require("./components/calendar");
const { identity } = require("./components/identity");
const { metadata } = require("../discovery/metadata");
const { sidebar } = require("./layouts/sidebar");
const { content } = require("./layouts/content");
const { link } = require("./shared/links");

function template(file, fields) {
  const html = fs.readFileSync(path.join(__dirname, "../web", file === "profile.html" ? "resume" : "preview", file), "utf8");
  return html.replace(/{{(\w+)}}/g, (_, key) => {
    if (!Object.hasOwn(fields, key)) throw new Error("Missing field " + key);
    return fields[key];
  });
}

function render(profile, { image, contributions, pdf = "", ...discovery } = {}) {
  require("../core/profile").validate(profile);
  const { design = "actual", color = "" } = profile;
  if (pdf && !/^[a-zA-Z0-9_-]+\.pdf$/.test(pdf)) throw new Error("Invalid PDF filename");
  const { favicon, ...header } = identity(profile.profile, image);
  // Profiles created before locale support use Spanish labels.
  const locale = profile.locale ?? "es";
  const labels = {
    ...require("./labels.json")[locale],
    locale,
    stack: localizedLabel(sectionKinds.skills, locale),
    languages: localizedLabel(sectionKinds.languages, locale),
  };
  const { alternate, site } = metadata(profile, discovery);
  const options = { ...labels, design, color, pdf };
  const { sections, education } = content(modules.sections(profile), image, labels);
  const page = template("profile.html", {
    ...options,
    alternate,
    ...sidebar(profile, labels, site, education),
    ...header,
    calendar: contributions ? calendar(contributions, link, locale) : "",
    sections,
  });
  return {
    html: renderTechnologies(page, locale).replace(/[ \t]+$/gm, ""),
    comparator: template("comparar.html", options),
    favicon,
  };
}

module.exports = { render };
