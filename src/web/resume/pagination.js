(() => {
  const main = document.querySelector("main");
  const first = main.firstElementChild;
  const content = first.querySelector("[data-content]");
  const sidebar = first.querySelector("[data-sidebar]");
  const portrait = sidebar.querySelector("[data-portrait]");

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
    const sheet = first.cloneNode(false);
    sheet.removeAttribute("id");
    sheet.removeAttribute("aria-label");
    sheet.removeAttribute("style");
    const columns = content.parentElement.cloneNode(false);
    const aside = sidebar.cloneNode(false);
    aside.append(portrait.cloneNode(true));
    if (wide && !details.isConnected) aside.append(details);
    columns.append(aside, content.cloneNode(false));
    sheet.append(columns);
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
    part.append(heading, section.querySelector("[data-entries]").cloneNode(false));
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

  // Reassemble fragments before measuring again. Preserve links and listeners.
  function restoreSections() {
    for (const part of main.querySelectorAll("[data-continues]")) {
      const section = document.getElementById(part.dataset.continues);
      section.querySelector("[data-entries]").append(...part.querySelector("[data-entries]").children);
      part.remove();
    }
    const sections = [...main.querySelectorAll("[data-content] > section")];
    const groups = wide ? [] : [...main.querySelectorAll("[data-sidebar] > :not([data-portrait])")];
    if (wide) details.remove();
    for (const block of [...sections, ...groups]) block.remove();
    while (first.nextElementSibling) first.nextElementSibling.remove();
    return { sections, groups };
  }

  function paginateContent(sections) {
    let right = content;
    for (const section of sections) {
      let timeline = section.querySelector("[data-entries]");
      const entries = [...timeline.children];
      timeline.replaceChildren();
      right.append(section);
      for (const entry of entries) {
        timeline.append(entry);
        if (!overflows(right)) continue;

        // Keep each heading with its first entry.
        if (timeline.childElementCount === 1) {
          if (right.childElementCount === 1) continue;
          right = addSheet().querySelector("[data-content]");
          right.append(section);
        } else {
          const part = continuation(section);
          right = addSheet().querySelector("[data-content]");
          right.append(part);
          timeline = part.querySelector("[data-entries]");
          timeline.append(entry);
        }
      }
    }
  }

  function paginateSidebar(groups) {
    let sheet = first;
    let aside = sidebar;
    for (const group of groups) {
      // Separate two skills headings only if the main column already needs page two.
      if (group === details && sheet === first && sheet.nextElementSibling &&
          aside.querySelector(".featured-skills") && group.querySelector(".skill-details")) {
        sheet = sheet.nextElementSibling;
        aside = sheet.querySelector("[data-sidebar]");
      }
      aside.append(group);
      if (overflows(aside) && aside.childElementCount > 2) {
        sheet = sheet.nextElementSibling || addSheet();
        aside = sheet.querySelector("[data-sidebar]");
        aside.append(group);
      }
    }
    if (wide && !details.isConnected && details.childElementCount) {
      // Short profiles can fit the details on the first page.
      content.append(details);
      if (overflows(content)) {
        details.remove();
        addSheet();
      }
    }
  }

  const detailSkills = details.querySelector(".skills");
  const originalSkills = detailSkills ? [...detailSkills.children] : [];

  function restoreSkills() {
    for (const aside of main.querySelectorAll("[data-balance]")) delete aside.dataset.balance;
    if (detailSkills) detailSkills.replaceChildren(...originalSkills);
  }

  function balanceSidebar() {
    if (wide || main.children.length !== 2 ||
        document.documentElement.dataset.design !== "actual") return;
    const left = first.querySelector("[data-sidebar]");
    const right = first.nextElementSibling.querySelector("[data-sidebar]");
    const featured = left.querySelector(".featured-skills .skills");
    if (!featured || !detailSkills || !right.contains(detailSkills) || !originalSkills.length) return;
    const fits = aside => !overflows(aside) &&
      aside.scrollWidth <= aside.clientWidth &&
      [...aside.querySelectorAll(".tools")].every(list => list.scrollWidth <= list.clientWidth);
    // Keep at least one complete category under the continuation heading.
    for (const mode of ["list", "grid"]) {
      let best = Infinity;
      let split = 0;
      for (const aside of [left, right]) aside.dataset.balance = mode;
      for (let count = 0; count < originalSkills.length; count++) {
        if (count) featured.append(originalSkills[count - 1]);
        if (!fits(left) || !fits(right)) continue;
        const difference = Math.abs(left.getBoundingClientRect().height - right.getBoundingClientRect().height);
        if (difference < best) {
          best = difference;
          split = count;
        }
      }
      detailSkills.replaceChildren(...originalSkills);
      if (Number.isFinite(best)) {
        featured.append(...originalSkills.slice(0, split));
        return;
      }
    }
    restoreSkills();
  }

  function paginate(printing = false) {
    changes.disconnect();
    main.classList.add("measuring");
    restoreSkills();
    fitCompanyNames();
    const { sections, groups } = restoreSections();
    paginateContent(sections);
    paginateSidebar(groups);
    balanceSidebar();
    // Print the story before its sidebar. Wide layouts already start with the profile.
    if (!wide && printing) {
      for (const columns of main.querySelectorAll(".columns")) {
        columns.prepend(columns.querySelector("[data-content]"));
      }
    } else if (sidebar.previousElementSibling) {
      sidebar.parentElement.prepend(sidebar);
    }
    main.classList.remove("measuring");
    changes.observe(main, { childList: true, characterData: true, subtree: true });
  }

  const changes = new MutationObserver(records => {
    if (records.some(record => !record.target.parentElement.closest(".calendar, .day-controls"))) {
      paginate();
    }
  });
  window.addEventListener("beforeprint", () => paginate(true));
  window.addEventListener("afterprint", () => paginate());
  function ready() {
    document.fonts.ready.then(() => {
      paginate();
      if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
    });
  }
  if (document.readyState === "complete") ready();
  else window.addEventListener("load", ready, { once: true });
})();
