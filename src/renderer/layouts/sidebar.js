const modules = require("../../modules/presentation");
const { contacts } = require("../components/contacts");
const { highlights } = require("../components/highlights");
const { skills } = require("../components/skills");
const { languages } = require("../components/languages");

function sidebar(profile, labels, site, education) {
  const stack = skills(modules.skills(profile), labels);
  return {
    contacts: contacts(modules.contacts(profile), labels, site),
    highlights: highlights(profile.highlights, labels.locale),
    featured: stack.featured,
    details: [
      stack.details,
      education,
      languages(profile.languages, labels),
    ].join(""),
  };
}

module.exports = { sidebar };
