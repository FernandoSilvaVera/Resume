// A small, reversible Markdown grammar. Profile prose is text, never executable markup.
const { validate } = require("../core/profile");
const { calendar } = require("../renderer/calendar");

const groups = {
  Contact: ["contacts", "text", ["icon", "url"]],
  Highlights: ["highlights", "label", ["icon", "title", "detail", "url"]],
  Skills: ["skills", "label", ["tech"]],
};
const identity = ["role", "specialty", "locale", "design", "color", "photo", "description", "pdf"];
const entryFields = ["id", "company", "logo", "initials", "sector", "dates", "tech", "url"];
const sections = { Experience: "experience", Freelance: "freelance", Projects: "projects" };

function parseMarkdown(source) {
  const lines = source.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").trim().split("\n");
  if (!/^# \S/.test(lines[0])) throw new Error("CV.md: start with # Full name");
  const profile = { name: lines[0].slice(2) };
  const seen = new Set();
  let block, section, activity, record = profile, fields = identity, prose = "summary";
  let achievements = false;
  const ids = new Set();
  let i = 0;
  function fail(message) { throw new Error("CV.md line " + (i + 1) + ": " + message); }
  function finish() {
    if (achievements && !record.achievements) fail("add at least one achievement");
    achievements = false;
    if (section && record === section) {
      if (!section.id || ids.has(section.id)) fail("missing or duplicate section ID");
      ids.add(section.id);
    }
  }
  for (i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) {
      if (prose && record?.[prose] && lines[i + 1] && !/^(#|- )/.test(lines[i + 1])) record[prose] += "\n";
      continue;
    }
    if (line.startsWith("## ")) {
      finish();
      block = line.slice(3).trim();
      if (seen.has(block) && block !== "Section") fail("duplicate " + block);
      seen.add(block);
      section = record = prose = null;
      if (Object.hasOwn(groups, block)) profile[groups[block][0]] = [];
      else if (block === "Education" || block === "Languages") {
        record = profile;
        fields = block === "Education" ? ["education", "school"] : ["languages"];
      } else if (Object.hasOwn(sections, block) || block === "Section") {
        record = section = { items: [] };
        if (block !== "Section") section.id = sections[block];
        fields = ["id", "title", "icon", "headingId"];
        (profile.sections ??= []).push(section);
      } else if (block === "Contributions") {
        if (lines[++i]?.trim() === "") ++i;
        if (lines[i] !== "```json") fail("expected a JSON code block");
        const start = ++i;
        while (i < lines.length && lines[i] !== "```") i++;
        if (i === lines.length) fail("unclosed activity block");
        try {
          activity = JSON.parse(lines.slice(start, i).join("\n"));
          if (!activity || typeof activity.start !== "string" ||
              (activity.url && !/^https?:\/\/\S+$/i.test(activity.url))) fail("invalid activity");
          calendar(activity, () => "");
        } catch { fail("invalid contributions, check start Sunday, counts, levels and URL"); }
      } else fail("unknown section " + block);
    } else if (line.startsWith("### ")) {
      finish();
      const title = line.slice(4).trim();
      if (!title) fail("empty entry title");
      if (section) {
        record = { title };
        section.items.push(record);
        fields = entryFields;
        prose = "description";
      } else if (Object.hasOwn(groups, block)) {
        const [key, name, keys] = groups[block];
        record = { [name]: title };
        profile[key].push(record);
        fields = keys;
      } else fail("unexpected entry");
    } else if (line === "#### Achievements" && section && record !== section && !achievements) {
      achievements = true;
    } else if (!record) fail("expected a heading");
    else if (achievements) {
      if (!/^- \S/.test(line)) fail("expected an achievement bullet");
      record.achievements = [record.achievements, line.slice(2)].filter(Boolean).join("\n");
    } else if (line.startsWith("- ")) {
      const match = line.match(/^- (\w+):(?: (.*))?$/);
      if (!match || !fields.includes(match[1])) fail("invalid field");
      const [, key, value = ""] = match;
      if (Object.hasOwn(record, key)) fail("duplicate " + key);
      if (value.startsWith('"')) {
        try { record[key] = JSON.parse(value); } catch { fail("invalid quoted field"); }
        if (typeof record[key] !== "string") fail("expected text");
      } else record[key] = key === "tech" ? (value ? value.split(/,\s*/) : []) : value;
    } else if (prose && !line.startsWith("#")) {
      const value = line.replace(/^\\(?=[#\\-])/, "");
      record[prose] = record[prose] ? record[prose] + "\n" + value : value;
    } else fail("unexpected text");
  }
  finish();
  validate(profile);
  return { profile, activity };
}

function toMarkdown(profile, activity) {
  validate(profile);
  if (profile.calendar) throw new Error("Embed calendar data in Contributions");
  const lines = ["# " + profile.name, ""];
  function write(row, keys) {
    for (const key of keys) {
      const value = row[key];
      if (value === undefined) continue;
      const text = key === "tech" ? value.join(", ") : value;
      const encoded = /^"|[\r\n]|\s$/.test(text) ? JSON.stringify(text) : text;
      lines.push(("- " + key + ": " + encoded).trimEnd());
    }
  }
  function body(text) {
    if (text) lines.push("", text.replace(/^[#\\-]/gm, "\\$&"));
  }
  write(profile, identity);
  body(profile.summary);
  for (const [heading, [key, label, keys]] of Object.entries(groups)) {
    if (!profile[key]) continue;
    lines.push("", "## " + heading);
    for (const row of profile[key]) {
      lines.push("", "### " + row[label], "");
      write(row, keys);
    }
  }
  for (const [heading, keys] of [["Education", ["education", "school"]], ["Languages", ["languages"]]]) {
    if (!keys.some(k => profile[k] !== undefined)) continue;
    lines.push("", "## " + heading, "");
    write(profile, keys);
  }
  for (const section of profile.sections || []) {
    const heading = Object.keys(sections).find(key => sections[key] === section.id) || "Section";
    lines.push("", "## " + heading, "");
    if (heading === "Section") write(section, ["id"]);
    write(section, ["title", "icon", "headingId"]);
    for (const item of section.items) {
      lines.push("", "### " + item.title, "");
      write(item, entryFields);
      body(item.description);
      if (item.achievements) {
        lines.push("", "#### Achievements", "");
        for (const text of item.achievements.split("\n")) lines.push("- " + text);
      }
    }
  }
  if (activity) lines.push("", "## Contributions", "", "```json", JSON.stringify(activity), "```");
  return lines.join("\n").trimEnd() + "\n";
}

module.exports = { parseMarkdown, toMarkdown };
