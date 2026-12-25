const { text } = require("./html");

function link(url, label, cls = "", tag = "span") {
  const attr = cls ? ` class="${cls}"` : "";
  if (!url) return `<${tag}${attr}>${label}</${tag}>`;
  if (!/^(https?:\/\/|mailto:|tel:|#[a-z])/i.test(url)) throw new Error("Invalid link");
  return `<a${attr} href="${text(url)}">${label}</a>`;
}

module.exports = { link };
