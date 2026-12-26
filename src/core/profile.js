const { designs, colors } = require("./appearance");
const schema = structuredClone(require("./profile.schema.json"));
const fields = schema.properties;
const section = fields.sections.items.properties;
const entry = section.items.items.properties;
const competency = fields.skills.items.properties.competencies.items.properties;
competency.key.enum = Object.keys(require("../catalog/competencies.json"));
fields.design.enum = Object.keys(designs);
fields.color.enum = colors;
for (const group of [fields.contacts.items.properties, fields.highlights.items.properties, section, competency]) {
  group.icon.enum = Object.keys(require("../catalog/icons.json"));
}
section.kind.enum = Object.keys(require("../catalog/sections.json"));
fields.skills.items.properties.group.enum = Object.keys(require("../catalog/technology-groups.json"));
entry.sector.enum = Object.keys(require("../catalog/sectors.json"));
entry.tech.items.enum = fields.skills.items.properties.tech.items.enum =
  Object.keys(require("../catalog/technologies.json"));

// Keep local builds dependency-free. Check the keywords used in the profile schema.
function validate(value, rule = schema, path = "profile.json") {
  const fail = message => { throw new Error(path + ": " + message); };
  const kind = value === null ? "null" : Array.isArray(value) ? "array" : typeof value;
  if (rule.type && kind !== rule.type) fail("expected " + rule.type);
  if (rule.enum && !rule.enum.includes(value)) fail("choose one of " + rule.enum.join(", "));
  if (rule.pattern && !new RegExp(rule.pattern).test(value)) {
    if (path.endsWith(".url")) fail("Invalid link. Use https://, http://, mailto:, tel: or #anchor");
    if (rule.pattern === "\\S") fail("enter a non-empty value");
    fail(path.endsWith(".pdf") ? "expected a PDF filename" : "use a lowercase ID starting with a letter");
  }
  if (rule.properties) {
    // Alternative branches in this schema only test field presence.
    for (const { anyOf, oneOf } of rule.allOf ?? [rule]) {
      const options = anyOf ?? oneOf;
      if (!options) continue;
      const matches = options.filter(option => option.required.every(key =>
        Object.hasOwn(value, key) && value[key] !== undefined));
      if (!matches.length || (oneOf && matches.length !== 1)) {
        fail("provide " + options.map(option => option.required.join(" and ")).join(" or "));
      }
    }
    for (const key of rule.required ?? []) {
      if (!Object.hasOwn(value, key) || value[key] === undefined) fail("missing " + key);
    }
    for (const [key, child] of Object.entries(value)) {
      if (!Object.hasOwn(rule.properties, key)) fail("unknown field " + key);
      if (child !== undefined) validate(child, rule.properties[key], path + "." + key);
    }
  }
  if (rule === schema) {
    const sections = value.sections ?? [];
    const studies = sections.filter(item => item.kind === "education");
    if (studies.length > 1) fail("put all qualifications in one education section");
    for (const [index, section] of sections.entries()) {
      const field = "sections[" + index + "]";
      if (section.kind !== "education" && section.placement === "sidebar")
        fail(field + ".placement: only education supports the sidebar");
      for (const [i, item] of section.items.entries()) {
        const path = field + ".items[" + i + "]";
        if (item.dates !== undefined && (item.start || item.end))
          fail(path + ": use dates or separate start and end values");
        if (item.institution && section.kind !== "education")
          fail(path + ".institution: expected an education section");
        if (section.kind === "education") {
          for (const key of ["company", "logo", "initials", "sector", "achievements", "tech"]) {
            if (item[key] !== undefined) fail(path + "." + key + ": unsupported education field");
          }
        }
      }
    }
  }
  if (rule.items) {
    if (rule.minItems && value.length < rule.minItems) fail("expected at least " + rule.minItems + " item");
    if (rule.uniqueItems && new Set(value).size !== value.length) fail("remove duplicate entries");
    value.forEach((v, i) => validate(v, rule.items, path + "[" + i + "]"));
  }
}

module.exports = { schema, validate };
