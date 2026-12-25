const { text } = require("../renderer/shared/html");

function publicUrl(value, label) {
  const url = typeof value === "string" && URL.canParse(value) && new URL(value);
  if (!url || url.protocol !== "https:" || url.username || url.password ||
      /[?#\s\\]/.test(value)) {
    throw new Error("Expected a public " + label + " HTTPS URL without credentials, query or fragment.");
  }
  return url;
}

function metadata({ publicMarkdownUrl, publicSiteUrl }) {
  if (publicMarkdownUrl === undefined && publicSiteUrl === undefined) return { alternate: "" };
  const markdown = publicUrl(publicMarkdownUrl, "Markdown");
  const site = publicSiteUrl === undefined ? undefined : publicUrl(publicSiteUrl, "site");
  if (site && site.pathname !== "/") throw new Error("Expected the public site root.");
  return {
    alternate: `<link rel="alternate" type="text/markdown" href="${text(markdown.href)}" />`,
    site,
  };
}

module.exports = { metadata };
