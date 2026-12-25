const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const { execFileSync } = require("node:child_process");
const { parseEnv } = require("node:util");
const { parseMarkdown } = require("../markdown/profile");

const root = path.resolve(__dirname, "../..");
const local = path.join(root, "profiles/local");

function settings(argv = process.argv.slice(2)) {
  const file = path.join(root, ".env");
  const env = fs.existsSync(file) ? parseEnv(fs.readFileSync(file, "utf8")) : {};
  const get = name => process.env[name] ?? env[name];
  const index = argv.indexOf("--profile");
  if (index >= 0 && !argv[index + 1]) throw new Error("--profile needs a directory or CV.md");
  const directory = index >= 0 ? path.resolve(argv[index + 1]) : get("RESUME_LOCAL_PATH");
  if (directory) {
    const target = path.resolve(root, directory);
    return { folder: path.basename(target) === "CV.md" ? path.dirname(target) : target };
  }
  const repo = get("RESUME_REPOSITORY");
  if (repo) return { repo, ref: get("RESUME_REF") || "main" };
  return {};
}

// Fetch only Git objects. Never check out a remote working tree, run its code or load its .env.
function remote({ repo, ref }) {
  if (!/^https:\/\/github\.com\/[a-zA-Z0-9-]+\/[a-zA-Z0-9][a-zA-Z0-9_.-]*$/.test(repo) ||
      !/^[a-zA-Z0-9][a-zA-Z0-9._/-]*$/.test(ref) || ref.includes(".."))
    throw new Error("Expected a public GitHub URL and a branch, tag or commit");
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), "resume-source-"));
  const clean = () => fs.rmSync(folder, { recursive: true, force: true });
  const git = (...args) => execFileSync("git", ["-c", "credential.helper=", ...args], {
    cwd: folder, env: { ...process.env, GIT_TERMINAL_PROMPT: "0" },
    timeout: 60000, maxBuffer: 8 * 1024 * 1024,
  });
  try {
    git("init", "--bare", "-q");
    git("fetch", "--quiet", "--depth=1", "--no-tags", repo, ref);
    const read = file => git("cat-file", "blob", "FETCH_HEAD:" + file);
    const source = read("CV.md").toString();
    const { profile } = parseMarkdown(source);
    // Materialize only referenced images, outside the bare repository.
    const assets = fs.mkdtempSync(path.join(os.tmpdir(), "resume-images-"));
    process.once("exit", () => fs.rmSync(assets, { recursive: true, force: true }));
    const images = [profile.photo, ...(profile.sections || []).flatMap(s => s.items.map(i => i.logo))];
    for (const file of new Set(images.filter(Boolean))) {
      if (!/^[\w.-]+(?:\/[\w.-]+)*\.(png|jpe?g|webp|svg)$/i.test(file) || file.includes(".."))
        throw new Error("Invalid profile image path");
      const target = path.join(assets, file);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      const direct = git("ls-tree", "FETCH_HEAD", "--", file).length;
      fs.writeFileSync(target, read(direct ? file : "static/" + file));
    }
    fs.writeFileSync(path.join(assets, "CV.md"), source);
    return assets;
  } finally { clean(); }
}

function select({ owner = false, editor = false } = {}) {
  const configured = settings();
  if (configured.repo && (editor || owner))
    throw new Error("Use a local checkout for editing or publishing a reference site");
  if (configured.folder || configured.repo) {
    const folder = configured.folder || remote(configured);
    return { folder, file: "CV.md" };
  }
  if (owner) {
    const file = path.join(root, "profiles", require("../../package.json").siteProfile);
    return { folder: path.dirname(file), file: path.basename(file) };
  }
  return { folder: local, file: fs.existsSync(path.join(local, "CV.md")) ? "CV.md" : "cv.json" };
}

function readData(folder, file) {
  const source = fs.realpathSync(path.resolve(folder, file));
  if (!source.startsWith(fs.realpathSync(folder) + path.sep))
    throw new Error("File outside profile directory");
  return fs.readFileSync(source);
}

function load({ folder, file }) {
  const source = readData(folder, file).toString();
  if (file === "CV.md") return { ...parseMarkdown(source), source };
  return { profile: JSON.parse(source), source };
}

module.exports = { settings, select, readData, load, local };
