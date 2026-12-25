// Keep shared URLs stable when translating visible labels.
(() => {
    const designs = {
        actual: { title: { en: "Classic", es: "Actual" }, color: "verde" },
        compacto: { title: { en: "A · Compact", es: "A · Compacto" }, color: "verde", css: "compacto.css" },
        editorial: { title: { en: "B · Editorial", es: "B · Editorial" }, color: "burdeos", css: "editorial.css" },
        tecnico: { title: { en: "C · Technical", es: "C · Técnico" }, color: "azul", css: "tecnico.css" },
        panoramico: { title: { en: "D · Panoramic", es: "D · Panorámico" }, color: "violeta", css: "panoramico.css", header: true },
    };
    const colorTitles = {
        verde: { en: "Green", es: "Verde" },
        burdeos: { en: "Burgundy", es: "Burdeos" },
        azul: { en: "Blue", es: "Azul" },
        violeta: { en: "Violet", es: "Violeta" },
    };
    const colors = Object.keys(colorTitles);

    const defaults = typeof document === "undefined" ? {} : document.documentElement.dataset;
    function resolve(search, config = defaults) {
        const params = new URLSearchParams(search);
        const key = params.get("design");
        const fallback = Object.hasOwn(designs, config.defaultDesign) ? config.defaultDesign : "actual";
        const design = Object.hasOwn(designs, key) ? key : fallback;
        const requested = params.get("color");
        const preset = design === fallback && colors.includes(config.defaultColor)
            ? config.defaultColor : designs[design].color;
        const color = colors.includes(requested) ? requested : preset;
        const pdf = design === "actual" && color === "verde"
            ? "cv/" + (config.pdf || "CV.pdf")
            : "cv/designs/" + design + "-" + color + ".pdf";
        return { design, color, pdf, css: designs[design].css, header: !!designs[design].header };
    }

    if (typeof document === "undefined") {
        module.exports = { designs, colors, colorTitles, resolve };
        return;
    }
    if (document.currentScript?.hasAttribute("data-catalog")) {
        window.CVAppearance = { designs, colors, colorTitles, resolve };
        return;
    }
    const current = resolve(location.search);
    const html = document.documentElement;
    html.dataset.design = current.design;
    html.dataset.color = current.color;
    if (current.header) html.dataset.header = "wide";
    if (current.css) {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.setAttribute("blocking", "render");
        link.href = "assets/css/designs/" + current.css;
        document.head.append(link);
    }
    document.addEventListener("DOMContentLoaded", () => {
        const download = document.querySelector(".download");
        if (!download) return;
        if (defaults.pdf) {
            download.href = current.pdf;
        } else {
            download.removeAttribute("download");
            download.href = "#";
            download.title = html.lang === "en" ? "Print or save as PDF" : "Imprimir o guardar como PDF";
            download.setAttribute("aria-label", download.title);
            download.addEventListener("click", event => {
                event.preventDefault();
                window.print();
            });
        }
    });
})();
