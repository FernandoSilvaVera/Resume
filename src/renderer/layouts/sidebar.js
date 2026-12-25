const { text } = require("../shared/html");
const { group } = require("../shared/group");
const { contacts } = require("../components/contacts");
const { highlights } = require("../components/highlights");
const { skills } = require("../components/skills");
const { languages } = require("../components/languages");

function sidebar(profile, labels, agentLink) {
  const { education, school } = profile;
  const stack = skills(profile.skills, labels);
  const degree = education ? `<p>${text(education)}</p>` : "";
  const institution = school ? `<p class="muted">${text(school)}</p>` : "";
  return {
    contacts: contacts(profile.contacts, labels, agentLink),
    highlights: highlights(profile.highlights),
    featured: stack.featured,
    details: [
      stack.details,
      group(labels.education, degree + institution, "", "education"),
      languages(profile.languages, labels),
    ].join(""),
  };
}

module.exports = { sidebar };
