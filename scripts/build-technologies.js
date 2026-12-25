const fs = require("node:fs");
const path = require("node:path");
const catalog = require("./technologies.json");

// El repositorio público contiene site/. En el servidor la web está en la raíz.
const root = path.join(__dirname, "..");
const defaultPage = path.join(root, fs.existsSync(path.join(root, "site")) ? "site" : "", "index.html");

function renderTechnologies(html) {
  const icons = new Map();
  const sprite = /(<svg id="technology-icons"[^>]*>)[\s\S]*?<\/svg>/;
  if (!sprite.test(html)) throw new Error("Falta el contenedor de iconos de tecnologías");

  const lists = /^( *)(<ul\b[^>]*\bdata-tech="([^"]*)"[^>]*>)[\s\S]*?<\/ul>/gm;
  const page = html.replace(lists, (_, indent, opening, technologies) => {
    const ids = technologies.trim().split(/\s+/);
    if (new Set(ids).size !== ids.length) throw new Error("Tecnología repetida en " + technologies);

    const items = ids.map((id) => {
      if (!Object.hasOwn(catalog, id)) throw new Error("Tecnología desconocida: " + id);
      const { label, icon = id } = catalog[id];
      const graphic = catalog[icon];
      if (!/^[a-z0-9-]+$/.test(icon) || !graphic?.path || !/^[Mm][MmZzLlHhVvCcSsQqTtAa0-9 .,+eE-]+$/.test(graphic.path)) {
        throw new Error("Icono SVG incorrecto para " + id);
      }
      icons.set(icon, graphic);
      const text = label.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
      return `${indent}  <li><svg aria-hidden="true"><use href="#tech-${icon}"/></svg>${text}</li>`;
    });
    return [indent + opening, ...items, indent + "</ul>"].join("\n");
  });
  if (!icons.size || /<ul class="tools"(?![^>]* data-tech=)/.test(page)) {
    throw new Error("Todas las listas de tecnologías necesitan data-tech");
  }

  // Un único trazado por icono, también al abrir el HTML directamente desde disco.
  const symbols = Array.from(icons.keys()).sort().map((id) => {
    const { path, outline, size = 24 } = icons.get(id);
    if (!Number.isInteger(size) || size <= 0) throw new Error("Tamaño de icono incorrecto para " + id);
    const style = outline
      ? 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'
      : 'fill="currentColor"';
    return `      <symbol id="tech-${id}" viewBox="0 0 ${size} ${size}"><path ${style} d="${path}"/></symbol>`;
  });
  return page.replace(sprite, (_, opening) => [opening, ...symbols, "    </svg>"].join("\n"));
}

function buildTechnologies(file = defaultPage, check = false) {
  const original = fs.readFileSync(file, "utf8");
  const result = renderTechnologies(original);
  if (result === original) return;
  if (check) throw new Error("Regenera las tecnologías con node scripts/build-technologies.js");
  fs.writeFileSync(file, result);
}

if (require.main === module) buildTechnologies(defaultPage, process.argv.includes("--check"));
module.exports = { buildTechnologies, renderTechnologies };
