const { text } = require("../renderer/shared/html");
const { publicLinks } = require("./urls");

function metadata(source) {
  const { markdown, site } = publicLinks(source);
  const alternate = markdown ? `<link rel="alternate" type="text/markdown" href="${text(markdown.href)}" />` : "";
  return { alternate, site };
}

module.exports = { metadata };
