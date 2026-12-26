const schema = require("../schema/profile");
const { main } = require("../structure/resume.json");

// Check only the JSON Schema vocabulary used by the local contract.
function check(value, rule, path) {
  const fail = message => { throw new Error(path + ": " + message); };
  if (rule.oneOf) {
    const variant = rule.oneOf.find(option => option.properties.type.enum.includes(value?.type));
    if (!variant) fail("unknown highlight type");
    return check(value, variant, path);
  }
  const type = value === null ? "null" : Array.isArray(value) ? "array" : typeof value;
  const types = [rule.type].flat();
  if (!types.includes(type) && !(types.includes("integer") && Number.isInteger(value)))
    fail("expected " + types.join(" or "));
  if (value === null) return;
  if (rule.enum && !rule.enum.includes(value)) fail("choose one of " + rule.enum.join(", "));
  if (rule.pattern && !new RegExp(rule.pattern).test(value)) fail("invalid format");
  if (type === "number" && (!Number.isFinite(value) || value < rule.minimum ||
    value > rule.maximum || value <= rule.exclusiveMinimum)) fail("number out of range");
  if (rule.properties) {
    for (const key of rule.required) {
      if (!Object.hasOwn(value, key) || value[key] === undefined) fail("missing " + key);
    }
    for (const [key, child] of Object.entries(value)) {
      if (!Object.hasOwn(rule.properties, key)) fail("unknown field " + key);
      if (child !== undefined) check(child, rule.properties[key], path + "." + key);
    }
  }
  if (rule.items) {
    if (value.length < rule.minItems) fail("empty group");
    if (rule.uniqueItems && new Set(value).size !== value.length) fail("duplicate entry");
    value.forEach((v, i) => check(v, rule.items, path + "[" + i + "]"));
  }
}

function validate(data) {
  check(data, schema, "profile.json");
  const languages = data.languages?.map(row => row.language) ?? [];
  if (new Set(languages).size !== languages.length) throw new Error("profile.json.languages: duplicate language");
  for (const module of Object.keys(main)) {
    for (const [i, item] of (data[module] ?? []).entries()) {
      if ((item.date && (item.start || item.end !== undefined)) ||
          (item.end === null && !item.start) ||
          (item.start && item.end && item.start > item.end.padEnd(7, "9")))
        throw new Error("profile.json." + module + "[" + i + "]: invalid period");
    }
  }
}

module.exports = { schema, validate };
