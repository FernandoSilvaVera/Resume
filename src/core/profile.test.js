const test = require("node:test");
const assert = require("node:assert/strict");
const { validate, schema } = require("./profile");

test("profile errors identify invalid fields, including nested catalog keys", () => {
  const profile = { name: "Alex", role: "Developer" };
  validate(profile);
  validate({ ...profile, locale: undefined });
  assert.throws(() => validate({ ...profile, role: undefined }), /missing role/);
  assert.throws(() => validate({ ...profile, contacts: [{ text: undefined }] }), /missing text/);
  assert.throws(() => validate({ ...profile, role: "  " }), /role: enter/);
  assert.throws(() => validate({ ...profile, skill: [] }), /unknown field skill/);
  assert.throws(() => validate({ ...profile, contacts: [{}] }), /contacts\[0\]: missing text/);
  assert.throws(() => validate({ ...profile, skills: [{ label: "Stack", tech: ["fake"] }] }),
    /skills\[0\].tech\[0\]/);
  assert.throws(() => validate({ ...profile, sections: [{ id: "work", title: "Work", items: [
    { title: "Developer", sector: "typo" },
  ] }] }), /sections\[0\].items\[0\].sector/);
  assert(schema.properties.skills.items.properties.tech.items.enum.includes("react"));
});
