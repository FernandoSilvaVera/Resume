const { designs, colors } = require("../core/appearance");
const { object, list, choices, keys, unique, text, web, image } = require("./fields");
const entries = require("./experience");
const groups = require("../catalog/technology-groups.json");
const technologies = require("../catalog/technologies.json");
const byGroup = field => object(Object.fromEntries(Object.keys(groups).map(id => [id, field(id)])));
const string = pattern => ({ type: "string", pattern });
const year = { type: "integer", minimum: 1000, maximum: 9999 };
const workMode = keys(require("../catalog/work-modes.json"));

const highlight = (type, fields, required) =>
  object({ type: choices([type]), ...fields, url: web }, ["type", ...required]);

module.exports = {
  $schema: "https://json-schema.org/draft/2020-12/schema",
  ...object({
    profile: object({
      name: text, position: text, specialty: text, photo: image, summary: text, description: text,
    }, ["name", "position"]),
    locale: choices(["en", "es"]), design: keys(designs), color: choices(colors),
    pdf: string("^[a-zA-Z0-9_-]+\\.pdf$"),
    contact: object({
      location: text, workMode, email: string("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$"),
      phone: string("^\\+?[0-9][0-9 ().-]*$"), github: web, linkedin: web, website: web,
    }),
    highlights: list({ oneOf: [
      highlight("github-ranking", { percentile: { type: "number", exclusiveMinimum: 0, maximum: 100 }, year },
        ["percentile", "year", "url"]),
      highlight("accreditation", { name: text, issuer: text, year }, ["name", "issuer"]),
      highlight("freelance-projects", { platform: choices(["shakersworks"]), minimum: { type: "integer", minimum: 1 } },
        ["platform", "minimum"]),
      highlight("availability", { workMode, noticeDays: { type: "integer", minimum: 0 } }, ["workMode"]),
    ] }),
    technologies: byGroup(id => unique(choices(Object.keys(technologies).filter(key => technologies[key].groups.includes(id))))),
    competencies: byGroup(() => unique(keys(require("../catalog/competencies.json")))),
    languages: list(object({
      language: keys(require("../catalog/languages.json")), level: keys(require("../catalog/language-levels.json")),
    }, ["language", "level"])),
    ...Object.fromEntries(Object.entries(entries).map(([field, rule]) => [field, list(rule)])),
  }, ["profile"]),
};
