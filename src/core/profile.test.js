const test = require("node:test");
const assert = require("node:assert/strict");
const { validate } = require("./profile");

const base = { profile: { name: "Alex", position: "Engineer" } };
test("only fixed modules and catalog values enter the presentation", () => {
  validate(base);
  for (const change of [
    { sections: [{ kind: "projects", title: "Featured", items: [] }] },
    { otherProjects: [] }, { personalExperience: [{ name: "App", title: "Featured" }] },
    { education: [{ qualification: "Arts", placement: "sidebar" }] },
    { technologies: { arbitrary: ["php"] } }, { technologies: { backend: ["fake"] } },
    { technologies: { frontend: ["mysql"] } }, { technologies: { data: ["sql", "sql"] } },
    { competencies: { backend: ["Unregistered"] } },
    { highlights: [{ type: "ranking", title: "Free text" }] },
    { languages: "English" }, { languages: [{ language: "es", level: "great" }] },
    { languages: Array(2).fill({ language: "es", level: "B1" }) },
    { profile: { name: "Alex", position: " " } },
    { personalExperience: [{ name: "Work", sector: "typo" }] },
    { personalExperience: [{ name: "Work", start: "2025-13" }] },
    { personalExperience: [{ name: "Work", start: "2025", end: "2024" }] },
    { personalExperience: [{ name: "Work", date: "2025", end: null }] },
    { contact: { github: "javascript:alert(1)" } },
  ]) assert.throws(() => validate({ ...base, ...change }), /profile.json/, JSON.stringify(change));
});
