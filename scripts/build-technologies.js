const fs = require("node:fs");
const path = require("node:path");
const technologies = require("./technologies.json");
const sectors = require("./sectors.json");

// El repositorio público contiene site/. En el servidor la web está en la raíz.
const root = path.join(__dirname, "..");
const defaultPage = path.join(root, fs.existsSync(path.join(root, "site")) ? "site" : "", "index.html");

function renderTechnologies(html) {
  const icons = new Map();
  const sprite = /(<svg id="cv-icons"[^>]*>)[\s\S]*?<\/svg>/;
  if (!sprite.test(html)) throw new Error("Falta el contenedor de iconos del CV");

  function renderLabel(catalog, prefix, id) {
    if (!Object.hasOwn(catalog, id)) {
      const kind = prefix === "sector" ? "Sector desconocido" : "Tecnología desconocida";
      throw new Error(kind + ": " + id);
    }
    const { label, icon = id } = catalog[id];
    const graphic = catalog[icon];
    if (!/^[a-z0-9-]+$/.test(icon) || !graphic) {
      throw new Error("Icono SVG incorrecto para " + id);
    }
    const symbol = prefix + "-" + icon;
    icons.set(symbol, graphic);
    const text = label.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
    return `<svg aria-hidden="true"><use href="#${symbol}"/></svg>${text}`;
  }

  const lists = /^( *)(<ul\b[^>]*\bdata-tech="([^"]*)"[^>]*>)[\s\S]*?<\/ul>/gm;
  const page = html.replace(lists, (_, indent, opening, keys) => {
    const ids = keys.trim().split(/\s+/);
    if (new Set(ids).size !== ids.length) throw new Error("Tecnología repetida en " + keys);
    const items = ids.map((id) => `${indent}  <li>${renderLabel(technologies, "tech", id)}</li>`);
    return [indent + opening, ...items, indent + "</ul>"].join("\n");
  });
  if (!icons.size || /<ul class="tools"(?![^>]* data-tech=)/.test(page)) {
    throw new Error("Todas las listas de tecnologías necesitan data-tech");
  }

  const fields = /(<span\b[^>]*\bdata-sector="([^"]*)"[^>]*>)[\s\S]*?<\/span>/g;
  if (/<span class="sector"(?![^>]* data-sector=)/.test(page)) {
    throw new Error("Todos los sectores necesitan data-sector");
  }
  const result = page.replace(fields, (_, opening, key) =>
    `${opening}${renderLabel(sectors, "sector", key)}</span>`
  );

  // Los alias y las listas comparten un símbolo, incluso si tiene varias capas de color.
  const symbols = Array.from(icons.keys()).sort().map((id) => {
    const graphic = icons.get(id);
    const { layers = [graphic], size = 24 } = graphic;
    if (!Number.isInteger(size) || size <= 0) throw new Error("Tamaño de icono incorrecto para " + id);
    if (!Array.isArray(layers) || !layers.length) throw new Error("Faltan trazados para " + id);
    const paths = layers.map(({ path, color, outline }) => {
      if (!/^[Mm][MmZzLlHhVvCcSsQqTtAa0-9 .,+eE-]+$/.test(path)) {
        throw new Error("Trazado SVG incorrecto para " + id);
      }
      if ((color !== undefined || id.startsWith("tech-")) && !/^#[0-9a-f]{6}$/i.test(color)) {
        throw new Error("Color SVG incorrecto para " + id);
      }
      const paint = color ?? "currentColor";
      const style = outline
        ? `fill="none" stroke="${paint}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"`
        : `fill="${paint}"`;
      return `<path ${style} d="${path}"/>`;
    });
    return `      <symbol id="${id}" viewBox="0 0 ${size} ${size}">${paths.join("")}</symbol>`;
  });
  return result.replace(sprite, (_, opening) => [opening, ...symbols, "    </svg>"].join("\n"));
}

function buildTechnologies(file = defaultPage, check = false) {
  const original = fs.readFileSync(file, "utf8");
  const result = renderTechnologies(original);
  if (result === original) return;
  if (check) throw new Error("Regenera las etiquetas del CV con node scripts/build-technologies.js");
  fs.writeFileSync(file, result);
}

if (require.main === module) buildTechnologies(defaultPage, process.argv.includes("--check"));
module.exports = { buildTechnologies, renderTechnologies };
