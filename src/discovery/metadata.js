const { text } = require("../renderer/shared/html");
const { publicLinks, publicUrl } = require("./urls");

function person(profile, site, profiles = []) {
  if (!Array.isArray(profiles)) throw new Error("Expected a list of public profiles.");
  const sameAs = profiles.map(url => {
    const target = publicUrl(url, "profile");
    if (![profile.contact?.github, profile.contact?.linkedin, profile.contact?.website].includes(url))
      throw new Error("Each public profile must match a visible contact.");
    return target.href;
  });
  const json = JSON.stringify({
    "@context": "https://schema.org", "@type": "Person",
    name: profile.profile.name, jobTitle: [profile.profile.position, profile.profile.specialty].filter(Boolean).join(" · "),
    url: site.href, sameAs: sameAs.length ? sameAs : undefined,
  }).replaceAll("<", "\\u003c");
  return `<script type="application/ld+json">${json}</script>`;
}

function metadata(profile, source) {
  const { markdown, site, index, repository } = publicLinks(source);
  const links = [];
  if (markdown) links.push(`<link rel="alternate" type="text/markdown" href="${text(markdown.href)}" />`);
  if (index) {
    links.push(`<link rel="canonical" href="${text(site.href)}" />`);
    links.push(`<link rel="describedby" href="${text(index.href)}" />`);
    if (repository) links.push(`<meta name="dcterms.source" content="${text(repository.href)}" />`);
    links.push(person(profile, site, source.publicProfiles));
  }
  return { alternate: links.join("\n    "), site };
}

module.exports = { metadata };
