const { text } = require("../shared/html");

function identity(profile, image) {
  const { name, position: role, specialty, photo, summary } = profile;
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
  const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#123d36"/><text x="32" y="43" font-size="32" font-family="sans-serif" font-weight="bold" text-anchor="middle" fill="white">${text(initials)}</text></svg>`;
  return {
    favicon,
    title: text(name + " | " + role + (specialty ? " · " + specialty : "")),
    name: text(name),
    role: text(role),
    summary: text(summary),
    specialty: specialty ? ` <span class="specialty"><span>· </span>${text(specialty)}</span>` : "",
    description: text(profile.description || summary || role),
    portrait: photo
      ? `<img src="${image(photo)}" alt="" />`
      : `<span class="initials">${text(initials)}</span>`,
  };
}

module.exports = { identity };
