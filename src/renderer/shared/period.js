function period({ dates, start, end }, locale) {
  if (start && end) return start + " – " + end;
  if (start) return (locale === "en" ? "Started " : "Inicio en ") + start;
  return end || dates || "";
}

module.exports = { period };
