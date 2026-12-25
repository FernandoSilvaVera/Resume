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
  update();
})();
