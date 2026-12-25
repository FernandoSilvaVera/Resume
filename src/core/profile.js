const { designs, colors } = require("./appearance");
const schema = structuredClone(require("./profile.schema.json"));
const fields = schema.properties;
const section = fields.sections.items.properties;
const entry = section.items.items.properties;
fields.design.enum = Object.keys(designs);
fields.color.enum = colors;
for (const group of [fields.contacts.items.properties, fields.highlights.items.properties, section]) {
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
    // The schema only uses anyOf for alternative sets of required fields.
    if (rule.anyOf && !rule.anyOf.some(option =>
      option.required.every(key => Object.hasOwn(value, key) && value[key] !== undefined))) {
      fail("provide " + rule.anyOf.map(option => option.required.join(" and ")).join(" or "));
    }
    for (const key of rule.required) {
      if (!Object.hasOwn(value, key) || value[key] === undefined) fail("missing " + key);
    }
    for (const [key, child] of Object.entries(value)) {
      if (!Object.hasOwn(rule.properties, key)) fail("unknown field " + key);
      if (child !== undefined) validate(child, rule.properties[key], path + "." + key);
    }
  }
  if (rule.items) {
    if (rule.uniqueItems && new Set(value).size !== value.length) fail("remove duplicate entries");
    value.forEach((v, i) => validate(v, rule.items, path + "[" + i + "]"));
  }
}

module.exports = { schema, validate };
