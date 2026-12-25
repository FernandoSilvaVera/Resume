const { contacts } = require("../components/contacts");
const { highlights } = require("../components/highlights");
const { skills } = require("../components/skills");
const { languages } = require("../components/languages");

function sidebar(profile, labels, site, education) {
  const stack = skills(profile.skills, labels);
  return {
    contacts: contacts(profile.contacts, labels, site),
    highlights: highlights(profile.highlights),
    featured: stack.featured,
    details: [
      stack.details,
      education,
      languages(profile.languages, labels),
    ].join(""),
  };
}

module.exports = { sidebar };
