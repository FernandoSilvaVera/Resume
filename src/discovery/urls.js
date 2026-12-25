function publicUrl(value, label) {
  const url = typeof value === "string" && URL.canParse(value) && new URL(value);
  if (!url || url.protocol !== "https:" || url.username || url.password ||
      /[?#\s\\]/.test(value)) {
    throw new Error("Expected a public " + label + " HTTPS URL without credentials, query or fragment.");
  }
  return url;
}

function publicLinks({ publicMarkdownUrl, publicSiteUrl, publishMarkdown, publicRepositoryUrl }) {
  if (publishMarkdown !== undefined && typeof publishMarkdown !== "boolean")
    throw new Error("publishMarkdown must be a boolean.");
  if (!publishMarkdown && publicMarkdownUrl === undefined && publicSiteUrl === undefined) return {};
  const original = publicUrl(publicMarkdownUrl, "Markdown");
  const site = publicSiteUrl === undefined ? undefined : publicUrl(publicSiteUrl, "site");
  if (site && site.pathname !== "/") throw new Error("Expected the public site root.");
  if (!publishMarkdown) return { markdown: original, site };
  if (!site) throw new Error("Set publicSiteUrl before publishing Markdown.");
  const repository = publicRepositoryUrl === undefined ? undefined : publicUrl(publicRepositoryUrl, "repository");
  return {
    site, original, repository,
    markdown: new URL("CV.md", site),
    index: new URL("llms.txt", site),
  };
}

module.exports = { publicLinks, publicUrl };
