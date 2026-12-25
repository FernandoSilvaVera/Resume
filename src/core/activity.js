function validateActivity(activity) {
  const { start, counts, levels, url } = activity ?? {};
  const first = new Date(start + "T00:00:00Z");
  if (typeof start !== "string" || first.getUTCDay() !== 0 ||
      first.toISOString().slice(0, 10) !== start ||
      !Array.isArray(counts) || !counts.length || counts.length > 371 ||
      !counts.every(n => Number.isSafeInteger(n) && n >= 0)) {
    throw new Error("Calendar must start on Sunday and include 1 to 371 daily counts.");
  }
  if (levels !== undefined &&
      (typeof levels !== "string" || !/^[0-4]+$/.test(levels) || levels.length !== counts.length))
    throw new Error("Invalid levels");
  if (url !== undefined && (typeof url !== "string" || !/^https?:\/\/\S+$/i.test(url)))
    throw new Error("Invalid calendar URL");
  return first.getTime();
}

module.exports = { validateActivity };
