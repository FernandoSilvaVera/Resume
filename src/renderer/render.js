const fs = require("node:fs");
const path = require("node:path");
const sectionKinds = require("../catalog/sections.json");
const { renderTechnologies, localizedLabel } = require("../catalog/labels");
const { calendar } = require("./components/calendar");
const { identity } = require("./components/identity");
const { markdownLink } = require("./components/contacts");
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
    sections: content(profile.sections || [], image, labels),
  });
  return {
    html: renderTechnologies(page, locale).replace(/[ \t]+$/gm, ""),
    comparator: template("comparar.html", options),
    favicon,
  };
}

module.exports = { render };
