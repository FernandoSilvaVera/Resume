const { contacts } = require("../components/contacts");
const { highlights } = require("../components/highlights");
const { skills } = require("../components/skills");
const { languages } = require("../components/languages");

function sidebar(profile, labels, agentLink, education) {
  const stack = skills(profile.skills, labels);
  return {
    contacts: contacts(profile.contacts, labels, agentLink),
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
