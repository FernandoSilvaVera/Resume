const object = (properties, required = []) => ({ type: "object", additionalProperties: false, properties, required });
const list = items => ({ type: "array", items });
const choices = values => ({ type: "string", enum: values });
const keys = catalog => choices(Object.keys(catalog));
const unique = items => ({ ...list(items), uniqueItems: true, minItems: 1 });
const text = { type: "string", pattern: "\\S" };
const web = { type: "string", pattern: "^https?://[^\\s]+$" };
const image = { type: "string", pattern: "^images/(?!.*\\.\\.)[^\\\\]+\\.(png|jpe?g|svg|webp)$" };

module.exports = { object, list, choices, keys, unique, text, web, image };
