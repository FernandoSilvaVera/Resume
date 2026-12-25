(() => {
  const grid = document.querySelector(".calendar-grid");
  if (!grid) return;
  const counts = grid.dataset.counts.split(" ").map(Number);
  const start = Date.parse(grid.dataset.start);
  const last = counts.length - 1;
  const marker = grid.querySelector(".day-marker");
  const tip = grid.querySelector(".day-tip");
  const controls = document.querySelector(".day-controls");
  const [previous, next] = controls.querySelectorAll("button");
  const output = controls.querySelector("output");
  const en = document.documentElement.lang === "en";
  const date = new Intl.DateTimeFormat(en ? "en-US" : "es-ES", {
    timeZone: "UTC", day: "numeric", month: "long", year: "numeric",
  });
  const label = i => date.format(start + i * 86400000) + " · " +
    counts[i] + (en ? (counts[i] === 1 ? " contribution" : " contributions") : counts[i] === 1 ? " contribución" : " contribuciones");
  let current = last;

  // The grid starts on Sunday. Each cell advances ten SVG units.
  const width = 562, height = 89, left = 32, top = 18, step = 10;
  grid.tabIndex = 0;
  grid.setAttribute("role", "slider");
  grid.setAttribute("aria-label", en ? "Daily contributions. Use the arrow keys to change day or week" : "Contribuciones diarias. Usa las flechas para cambiar de día o semana");
  grid.setAttribute("aria-valuemin", 0);
  grid.setAttribute("aria-valuemax", last);

  function select(index, touch = false) {
    current = Math.max(0, Math.min(last, index));
    const text = label(current);
    grid.setAttribute("aria-valuenow", current);
    grid.setAttribute("aria-valuetext", text);
    const x = (left + step * Math.floor(current / 7) + 4) / width;
    const y = (top + step * (current % 7) + 4) / height;
    marker.style.left = x * 100 + "%";
    marker.style.top = y * 100 + "%";
    marker.hidden = false;
    tip.hidden = touch;
    controls.hidden = !touch;
    if (touch) {
      output.value = text;
      previous.disabled = current === 0;
      next.disabled = current === last;
    } else {
      tip.textContent = text;
      const half = tip.offsetWidth / 2;
      tip.style.left = Math.max(half, Math.min(grid.clientWidth - half, x * grid.clientWidth)) + "px";
      tip.style.top = y * 100 + "%";
    }
  }

  function hide() {
    marker.hidden = tip.hidden = controls.hidden = true;
  }

  function point(event) {
    const rect = grid.getBoundingClientRect();
    const col = Math.floor(((event.clientX - rect.left) * width / rect.width - left + 1) / step);
    const row = Math.floor(((event.clientY - rect.top) * height / rect.height - top + 1) / step);
    const index = col * 7 + row;
    if (col < 0 || row < 0 || row > 6 || index > last) {
      if (event.pointerType === "mouse") hide();
      return;
    }
    select(index, event.pointerType !== "mouse");
  }

  grid.addEventListener("pointermove", point);
  grid.addEventListener("pointerdown", event => {
    event.preventDefault();
    point(event);
  });
  grid.addEventListener("pointerleave", event => {
    if (event.pointerType === "mouse" && document.activeElement !== grid) hide();
  });
  grid.addEventListener("focus", () => select(current));
  grid.addEventListener("blur", hide);
  grid.addEventListener("keydown", event => {
    const targets = {
      ArrowRight: current + 7, ArrowLeft: current - 7,
      ArrowUp: current - 1, ArrowDown: current + 1, Home: 0, End: last,
    };
    if (event.key === "Escape") hide();
    if (Object.hasOwn(targets, event.key)) {
      event.preventDefault();
      select(targets[event.key]);
    }
  });
  previous.addEventListener("click", () => select(current - 1, true));
  next.addEventListener("click", () => select(current + 1, true));
  document.addEventListener("pointerdown", event => {
    if (!grid.contains(event.target) && !controls.contains(event.target)) hide();
  });
  select(last);
  hide();
})();
