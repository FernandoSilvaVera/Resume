const { object, text, keys, unique, web, image } = require("./fields");
const date = { type: "string", pattern: "^[0-9]{4}(-(0[1-9]|1[0-2]))?$" };
const common = {
  id: { type: "string", pattern: "^[a-z][a-z0-9-]*$" },
  start: date, end: { ...date, type: ["string", "null"] }, date,
  url: web, description: text,
};
// Legacy artwork fields remain valid for existing compositions; Resume owns symbols.
const work = {
  ...common, logo: image, initials: text,
  sector: keys(require("../catalog/sectors.json")),
  technologies: unique(keys(require("../catalog/technologies.json"))),
};
const job = object({ ...work, position: text, company: text }, ["company", "position"]);
const study = object({ ...common, qualification: text, institution: text }, ["qualification"]);

module.exports = {
  professionalExperience: job,
  personalExperience: object({ ...work, name: text }, ["name"]),
  freelanceExperience: object(job.properties, ["position"]),
  certifications: object({ ...common, name: text, issuer: text }, ["name"]),
  education: study,
};
