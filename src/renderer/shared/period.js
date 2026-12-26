const months = {
  es: "ene feb mar abr may jun jul ago sep oct nov dic".split(" "),
  en: "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" "),
};

function period({ date, start, end }, locale = "es") {
  function format(value, capitalize = true) {
    if (!value) return "";
    const [year, month] = value.split("-");
    if (!month) return year;
    const label = months[locale][Number(month) - 1];
    return (capitalize ? label[0].toUpperCase() + label.slice(1) : label) + " " + year;
  }
  if (date) return format(date);
  if (!start) return format(end);
  if (end === undefined) return (locale === "en" ? "Started " : "Inicio en ") + format(start, false);
  return format(start) + " – " + (end === null ? (locale === "en" ? "present" : "hoy") : format(end, false));
}

module.exports = { period };
