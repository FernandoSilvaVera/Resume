(() => {
  const { designs, colors, resolve } = window.CVAppearance;
  const design = document.querySelector("#design");
  const color = document.querySelector("#color");
  const phone = document.querySelector("#phone");
  const frame = document.querySelector("iframe");
  const current = resolve(location.search);
  const language = document.documentElement.lang;
  for (const [key, config] of Object.entries(designs))
      design.add(new Option(config.title[language], key));
  for (const key of colors)
      color.add(new Option(window.CVAppearance.colorTitles[key][language], key));
  design.value = current.design;
  color.value = current.color;
  if (!document.documentElement.dataset.pdf) document.querySelector("#save").remove();
  function update() {
      const params = new URLSearchParams({
          design: design.value,
          color: color.value,
      });
      document.querySelector("#browse").href = "?view=gallery&" + params;
      const selected = resolve(params);
      const url = "index.html?" + params;
      document.querySelector("#open").href = url;
      const save = document.querySelector("#save");
      if (save) save.href = selected.pdf;
      document.documentElement.dataset.color = selected.color;
      frame.src = url;
      if (location.protocol !== "file:")
          history.replaceState(null, "", "?" + params);
  }
  design.onchange = color.onchange = update;
  phone.onclick = () =>
      phone.setAttribute(
          "aria-pressed",
          document.querySelector("main").classList.toggle("mobile"),
      );
  if (new URLSearchParams(location.search).get("view") === "gallery") {
    showGallery();
  } else {
    update();
  }

  function showGallery() {
    document.querySelector("header").remove();
    document.querySelector("main").remove();
    const gallery = document.querySelector("#gallery");
    const swatches = gallery.querySelector(".swatches");
    const cards = gallery.querySelector(".cards");
    const root = document.documentElement;
    gallery.hidden = false;
    document.title = gallery.querySelector("h1").textContent;
    const observer = new ResizeObserver(entries => {
      for (const { target, contentRect } of entries) {
        target.style.setProperty("--zoom", contentRect.width / 794);
      }
    });
    for (const [key, config] of Object.entries(designs)) {
      const card = document.createElement("a");
      card.dataset.key = key;
      card.className = "template";
      card.innerHTML = '<div class="paper"><iframe tabindex="-1" aria-hidden="true" inert></iframe></div><span></span>';
      const label = config.title[language];
      card.querySelector("span").textContent = label;
      card.querySelector("iframe").title = label;
      cards.append(card);
      observer.observe(card.querySelector(".paper"));
    }
    function paint(key) {
      root.dataset.color = key;
      const params = new URLSearchParams({ design: current.design, color: key });
      gallery.querySelector("#back").href = "?" + params;
      if (location.protocol !== "file:") history.replaceState(null, "", "?view=gallery&" + params);
      for (const button of swatches.children)
        button.setAttribute("aria-pressed", button.value === key);
      for (const card of cards.children) {
        params.set("design", card.dataset.key);
        card.href = "?" + params;
        card.querySelector("iframe").src = "index.html?" + params;
      }
    }
    for (const key of colors) {
      const button = document.createElement("button");
      button.value = key;
      root.dataset.color = key;
      button.style.setProperty("--swatch", getComputedStyle(root).getPropertyValue("--accent"));
      button.textContent = window.CVAppearance.colorTitles[key][language];
      button.onclick = () => paint(key);
      swatches.append(button);
    }
    paint(current.color);
  }
})();
