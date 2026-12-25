(() => {
  const main = document.querySelector("main");
  const first = main.querySelector(".sheet");
  const portrait = first.querySelector(".pic");

  // Keep the layout stable while pagination temporarily detaches the sidebar.
  document.documentElement.toggleAttribute("data-featured-skills", !!first.querySelector(".featured-skills"));
  const wide = document.documentElement.dataset.header === "wide";
  const details = first.querySelector(".sidebar-details");
  if (wide) {
    const highlights = first.querySelectorAll(".distinction").length;
    first.style.setProperty("--highlights", Math.max(1, Math.min(4, highlights)));
    const intro = document.createElement("div");
    intro.className = "intro";
    intro.append(first.querySelector("header"), first.querySelector(".bio"));
    portrait.after(intro);
  }

  function addSheet() {
    const sheet = document.createElement("section");
    sheet.className = "sheet";
    sheet.innerHTML = '<div class="columns"><aside></aside><div class="right"></div></div>';
    sheet.querySelector("aside").append(portrait.cloneNode(true));
    if (wide && !details.isConnected) sheet.querySelector("aside").append(details);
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
    return column.getBoundingClientRect().bottom > column.parentElement.getBoundingClientRect().bottom;
  }

  // Measure company names at A4 width, including on mobile.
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

    // Reassemble fragments before measuring again. Preserve links and listeners.
    for (const part of main.querySelectorAll("[data-continues]")) {
      const section = document.getElementById(part.dataset.continues);
      section.querySelector(".timeline").append(...part.querySelectorAll("article"));
      part.remove();
    }
    const sections = [...main.querySelectorAll(".right > section")];
    // Wide headers reserve technical details for the second page.
    const groups = wide ? [] : [...main.querySelectorAll("aside > :not(.pic)")];
    if (wide) details.remove();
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

        // Keep each heading with its first entry.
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
    if (wide && !details.isConnected && details.childElementCount) {
      // Short profiles can fit the details on the first page.
      first.querySelector(".right").append(details);
      if (overflows(first.querySelector(".right"))) {
        details.remove();
        addSheet();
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
  function ready() {
    document.fonts.ready.then(() => {
      paginate();
      if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
    });
  }
  if (document.readyState === "complete") ready();
  else window.addEventListener("load", ready, { once: true });
})();
