const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");
const { validateActivity } = require("../core/activity");
const { validate } = require("../core/profile");

function verify(name, data, expected) {
  if (createHash("sha256").update(data).digest("hex") !== expected)
    throw new Error(name + " changed. Refresh the presentation with cv-compose.");
}

function readComposition(dir, markdown) {
  function read(name) {
    const file = path.join(dir, name);
    if (!fs.existsSync(file)) throw new Error("Missing " + name + ". Run cv-compose first.");
    if (!fs.lstatSync(file).isFile()) throw new Error("Expected a regular file for " + name);
    return fs.readFileSync(file);
  }

  const source = JSON.parse(read("source.json"));
  verify("CV.md", markdown, source.markdownSha256);
  const bytes = read("profile.json");
  verify("profile.json", bytes, source.profileSha256);
  const profile = JSON.parse(bytes);
  validate(profile);
  let activity;
  if (source.activitySha256 !== undefined) {
    const daily = read("activity.json");
    verify("activity.json", daily, source.activitySha256);
    activity = JSON.parse(daily);
    validateActivity(activity);
  }
  return { profile, source, activity, markdown };
}

module.exports = { readComposition };
