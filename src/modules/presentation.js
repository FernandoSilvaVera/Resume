const { main, educationSidebarThreshold, featuredGroups } = require("../structure/resume.json");
const groups = require("../catalog/technology-groups.json");
const modes = require("../catalog/work-modes.json");
const { localizedLabel } = require("../catalog/labels");

function sections(data) {
  const count = data.professionalExperience?.length ?? 0;
  return Object.entries(main).flatMap(([field, kind]) => {
    if (!data[field]?.length) return [];
    const items = data[field].map(entry => ({
      ...entry,
      title: entry.position ?? entry.name ?? entry.qualification,
      company: entry.company ?? entry.issuer,
      tech: entry.technologies,
    }));
    const sidebar = kind === "education" && count >= educationSidebarThreshold;
    return [{ id: kind, kind, items, placement: sidebar ? "sidebar" : "main" }];
  });
}

function skills({ technologies = {}, competencies = {} }) {
  return Object.keys(groups).flatMap(group => {
    const tech = technologies[group];
    const keys = competencies[group];
    if (!tech && !keys) return [];
    return [{ group, tech, competencies: keys, featured: featuredGroups.includes(group) }];
  });
}

function contacts({ contact = {}, locale }) {
  const { location, workMode, email, phone, github, linkedin, website } = contact;
  const place = [location, workMode && localizedLabel(modes[workMode], locale)].filter(Boolean).join(" · ");
  return [
    place && { icon: "location", text: place },
    email && { icon: "email", text: email, url: "mailto:" + email },
    phone && { icon: "phone", text: phone, url: "tel:" + phone.replace(/[^+0-9]/g, "") },
    github && { icon: "github", text: "GitHub", url: github },
    linkedin && { icon: "linkedin", text: "LinkedIn", url: linkedin },
    website && { icon: "website", text: new URL(website).host, url: website },
  ].filter(Boolean);
}

module.exports = { sections, skills, contacts };
