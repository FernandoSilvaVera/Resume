const technologies = require("./technologies.json");
const sectors = require("./sectors.json");

function localizedLabel(item, locale) {
  return locale === "en" ? item.labelEn ?? item.label : item.label;
}

function renderTechnologies(html, locale = "es") {
  const icons = new Map();
  const sprite = /(<svg id="cv-icons"[^>]*>)[\s\S]*?<\/svg>/;
  if (!sprite.test(html)) throw new Error("Missing CV icon container");

  function renderLabel(catalog, prefix, id) {
    if (!Object.hasOwn(catalog, id)) {
      const kind = prefix === "sector" ? "Unknown sector" : "Unknown technology";
      throw new Error(kind + ": " + id);
    }
    const { icon = id } = catalog[id];
    const graphic = catalog[icon];
    if (!/^[a-z0-9-]+$/.test(icon) || !graphic) {
      throw new Error("Invalid SVG icon for " + id);
    }
    const symbol = prefix + "-" + icon;
    icons.set(symbol, graphic);
    const localized = localizedLabel(catalog[id], locale);
    const text = localized.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
    return `<svg aria-hidden="true"><use href="#${symbol}"/></svg>${text}`;
  }

  const lists = /^( *)(<ul\b[^>]*\bdata-tech="([^"]*)"[^>]*>)[\s\S]*?<\/ul>/gm;
  const page = html.replace(lists, (_, indent, opening, keys) => {
    const ids = keys.trim().split(/\s+/);
    if (new Set(ids).size !== ids.length) throw new Error("Duplicate technology in " + keys);
    const items = ids.map((id) => `${indent}  <li>${renderLabel(technologies, "tech", id)}</li>`);
    return [indent + opening, ...items, indent + "</ul>"].join("\n");
  });
  if (/<ul class="tools"(?![^>]* data-tech=)/.test(page)) {
    throw new Error("All technology lists require data-tech");
  }

  const fields = /(<span\b[^>]*\bdata-sector="([^"]*)"[^>]*>)[\s\S]*?<\/span>/g;
  if (/<span class="sector"(?![^>]* data-sector=)/.test(page)) {
    throw new Error("All sectors require data-sector");
  }
  const result = page.replace(fields, (_, opening, key) =>
    `${opening}${renderLabel(sectors, "sector", key)}</span>`
  );

  // Aliases reuse the same symbol, including multicolor layers.
  const symbols = Array.from(icons.keys()).sort().map((id) => {
    const graphic = icons.get(id);
    const { layers = [graphic], size = 24 } = graphic;
    if (!Number.isInteger(size) || size <= 0) throw new Error("Invalid icon size for " + id);
    if (!Array.isArray(layers) || !layers.length) throw new Error("Missing paths for " + id);
    const paths = layers.map(({ path, color, outline }) => {
      if (!/^[Mm][MmZzLlHhVvCcSsQqTtAa0-9 .,+eE-]+$/.test(path)) {
        throw new Error("SVG path invalid for " + id);
      }
      if ((color !== undefined || id.startsWith("tech-")) && !/^#[0-9a-f]{6}$/i.test(color)) {
        throw new Error("SVG color invalid for " + id);
      }
      const paint = color ?? "currentColor";
      const style = outline
        ? `fill="none" stroke="${paint}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"`
        : `fill="${paint}"`;
      return `<path ${style} d="${path}"/>`;
    });
    const credit = graphic.credit
      ? ' data-credit="' + graphic.credit.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;") + '"'
      : "";
    return `      <symbol id="${id}"${credit} viewBox="0 0 ${size} ${size}">${paths.join("")}</symbol>`;
  });
  return result.replace(sprite, (_, opening) => [opening, ...symbols, "    </svg>"].join("\n"));
}

module.exports = { renderTechnologies, localizedLabel };
