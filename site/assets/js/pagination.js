(() => {
  const main = document.querySelector("main");
  const first = main.querySelector(".sheet");
  const portrait = first.querySelector(".pic");

  function addSheet() {
    const sheet = document.createElement("section");
    sheet.className = "sheet";
    sheet.innerHTML = '<div class="columns"><aside></aside><div class="right"></div></div>';
    sheet.querySelector("aside").append(portrait.cloneNode(true));
    main.append(sheet);
    return sheet;
  }

  function continuation(section) {
    const part = section.cloneNode(false);
    part.removeAttribute("id");
    part.dataset.continues = section.id;
    const heading = section.querySelector("h2").cloneNode(true);
    heading.removeAttribute("id");
    heading.setAttribute("aria-hidden", "true");
    part.append(heading, section.querySelector(".timeline").cloneNode(false));
    return part;
  }

  function overflows(column) {
    return column.getBoundingClientRect().height > column.parentElement.getBoundingClientRect().height;
  }

  // Usar el ancho de la columna A4 también para la versión móvil.
  function fitCompanyNames() {
    const names = main.querySelectorAll(".company-name");
    for (const name of names) {
      if (name.title) {
        name.textContent = name.title;
        name.removeAttribute("title");
      }
    }
    const longNames = [...names].filter(name => name.scrollWidth > name.clientWidth);
    for (const name of longNames) {
      name.title = name.textContent;
      name.textContent = name.title.split(/\s+/, 1)[0];
    }
  }

  function paginate() {
    changes.disconnect();
    main.classList.add("measuring");
    fitCompanyNames();

    // Reunir los fragmentos antes de medir de nuevo, conservando enlaces y eventos.
    for (const part of main.querySelectorAll("[data-continues]")) {
      const section = document.getElementById(part.dataset.continues);
      section.querySelector(".timeline").append(...part.querySelectorAll("article"));
      part.remove();
    }
    const sections = [...main.querySelectorAll(".right > section")];
    const groups = [...main.querySelectorAll("aside > :not(.pic)")];
    for (const block of [...sections, ...groups]) block.remove();
    for (const sheet of main.querySelectorAll(".sheet + .sheet")) sheet.remove();

    let right = first.querySelector(".right");
    for (const section of sections) {
      let timeline = section.querySelector(".timeline");
      const entries = [...timeline.children];
      timeline.replaceChildren();
      right.append(section);
      for (const entry of entries) {
        timeline.append(entry);
        if (!overflows(right)) continue;

        // El título siempre acompaña a la primera experiencia de su sección.
        if (timeline.childElementCount === 1) {
          if (right.childElementCount === 1) continue;
          right = addSheet().querySelector(".right");
          right.append(section);
        } else {
          const part = continuation(section);
          right = addSheet().querySelector(".right");
          right.append(part);
          timeline = part.querySelector(".timeline");
          timeline.append(entry);
        }
      }
    }

    let aside = first.querySelector("aside");
    for (const group of groups) {
      aside.append(group);
      if (overflows(aside) && aside.childElementCount > 2) {
        const next = aside.closest(".sheet").nextElementSibling || addSheet();
        aside = next.querySelector("aside");
        aside.append(group);
      }
    }
    main.classList.remove("measuring");
    changes.observe(main, { childList: true, characterData: true, subtree: true });
  }

  const changes = new MutationObserver(records => {
    if (records.some(record => !record.target.parentElement.closest(".calendar, .day-controls"))) {
      paginate();
    }
  });
  window.addEventListener("beforeprint", paginate);
  document.fonts.ready.then(() => {
    paginate();
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  });
})();
