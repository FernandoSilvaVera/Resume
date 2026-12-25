const spanishMonths = "Ene Feb Mar Abr May Jun Jul Ago Sep Oct Nov Dic".split(" ");
const day = 86400000;

function calendar({ start, counts, levels, url }, link, locale = "es") {
  const en = locale === "en";
  const months = en ? "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ") : spanishMonths;
  const first = Date.parse(start + "T00:00:00Z");
  if (
    !Number.isFinite(first) ||
    new Date(first).getUTCDay() !== 0 ||
    !Array.isArray(counts) ||
    !counts.length ||
    counts.length > 371 ||
    !counts.every((n) => Number.isSafeInteger(n) && n >= 0)
  ) {
    throw new Error("Calendar must start on Sunday and include 1 to 371 daily counts.");
  }
  if (levels && (!/^[0-4]+$/.test(levels) || levels.length !== counts.length))
    throw new Error("Invalid levels");
  const peak = Math.max(1, ...counts);
  const last = new Date(first + day * (counts.length - 1));
  const date =
    last.getUTCDate() + " " + (en ? months[last.getUTCMonth()] : months[last.getUTCMonth()].toLowerCase()) + " " + last.getUTCFullYear();
  const sum = counts.reduce((a, b) => a + b, 0);
  const total = new Intl.NumberFormat(en ? "en-US" : "es-ES").format(sum);
  const unit = en
    ? (sum === 1 ? "contribution" : "contributions")
    : (sum === 1 ? "contribución" : "contribuciones");
  const labels = [];
  const cells = counts.map((n, i) => {
    const x = 32 + Math.floor(i / 7) * 10;
    const d = new Date(first + day * i);
    if (d.getUTCDate() === 1 && x <= 540)
      labels.push(`<text x="${x}" y="11">${months[d.getUTCMonth()]}</text>`);
    const level = levels ? levels[i] : Math.ceil((n * 4) / peak);
    return `<rect x="${x}" y="${18 + (i % 7) * 10}" width="8" height="8" rx="1.8" fill="var(--scale${level})"/>`;
  });
  const caption = `<strong><span class="count">${total}</span> ${unit}${counts.length >= 365 ? (en ? " in the last year" : " en el último año") : ""}</strong>`;
  return `<div class="contributions">
    ${link(url, caption)}
    <div class="calendar">
      <div class="calendar-grid" data-start="${new Date(first).toISOString().slice(0, 10)}" data-counts="${counts.join(" ")}">
        <svg class="calendar-art" aria-hidden="true" viewBox="0 0 562 89" font-family="Arial, sans-serif" font-size="12" fill="var(--body)">
          ${labels.join("\n")}
          <text x="26" y="36" text-anchor="end">${en ? "Mon" : "Lun"}</text>
          <text x="26" y="56" text-anchor="end">${en ? "Wed" : "Mié"}</text>
          <text x="26" y="76" text-anchor="end">${en ? "Fri" : "Vie"}</text>
          ${cells.join("\n")}
        </svg>
        <span class="day-marker" hidden></span><span class="day-tip" hidden aria-hidden="true"></span>
      </div>
      <div class="calendar-footer"><span>GitHub · ${date}</span><span class="scale" aria-hidden="true">${en ? "Less" : "Menos"} <i></i><i></i><i></i><i></i><i></i> ${en ? "More" : "Más"}</span></div>
    </div>
    <div class="day-controls" hidden>
      <button type="button" aria-label="${en ? "Previous day" : "Día anterior"}">‹</button><output></output>
      <button type="button" aria-label="${en ? "Next day" : "Día siguiente"}">›</button>
    </div>
  </div>`;
}
module.exports = { calendar };
