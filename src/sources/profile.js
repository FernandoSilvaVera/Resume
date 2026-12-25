const fs = require("node:fs");
const path = require("node:path");
const { parseEnv } = require("node:util");
const { readComposition } = require("./composition");

const root = path.resolve(__dirname, "../..");

function select() {
  const args = process.argv.slice(2);
  const index = args.indexOf("--profile");
  let location;
  if (index >= 0) {
    location = args[index + 1];
    if (!location || location.startsWith("--")) throw new Error("--profile needs a directory or CV.md");
    location = path.resolve(location);
  } else {
    const file = path.join(root, ".env");
    const env = fs.existsSync(file) ? parseEnv(fs.readFileSync(file, "utf8")) : {};
    location = process.env.RESUME_LOCAL_PATH ?? env.RESUME_LOCAL_PATH;
  }
  if (!location?.trim()) throw new Error("Select a local CV with RESUME_LOCAL_PATH or --profile. See README.md");
  const target = path.resolve(root, location);
  const folder = path.basename(target) === "CV.md" ? path.dirname(target) : target;
  if (!fs.existsSync(path.join(folder, "CV.md")))
    throw new Error("Missing CV.md in " + folder + ". See the cv-connect skill.");
  return { folder, file: "CV.md" };
}

function readData(folder, file) {
  const source = fs.realpathSync(path.resolve(folder, file));
  if (!source.startsWith(fs.realpathSync(folder) + path.sep))
    throw new Error("File outside profile directory");
  return fs.readFileSync(source);
}

function readImage(folder, file) {
  const root = fs.realpathSync(folder);
  const target = path.join(root, file);
  if (!file.startsWith("images/") || file.includes("\\") ||
      file.split("/").some(part => !part || part.startsWith(".")) ||
      !/\.(png|jpe?g|webp|svg)$/i.test(file) || fs.realpathSync(target) !== target) {
    throw new Error("Invalid image path. Use a file under images/.");
  }
  return fs.readFileSync(target);
}

function load({ folder, file }) {
  return readComposition(path.join(root, ".generated"), readData(folder, file));
}

module.exports = { select, readImage, load };
