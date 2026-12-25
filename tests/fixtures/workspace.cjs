const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const { execFileSync } = require("node:child_process");
const assert = require("node:assert/strict");

const repo = path.resolve(__dirname, "../..");

// Build only from an explicit source set. Keep personal profiles and outputs out.
function workspace(t) {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), "resume-test-"));
  t.after(() => fs.rmSync(temp, { recursive: true, force: true }));
  const root = path.join(temp, "source");
  for (const name of [".env.example", "LICENSE", "package.json", "tools", "src", "tests/fixtures/CV.md"]) {
    fs.cpSync(path.join(repo, name), path.join(root, name), {
      recursive: true,
      filter(file) {
        assert(!fs.lstatSync(file).isSymbolicLink(), "Unexpected source symlink");
        return true;
      },
    });
  }
  fs.cpSync(path.join(repo, "tests/fixtures/presentation"), path.join(root, ".generated"), { recursive: true });
  return root;
}

function testEnv(overrides) {
  const env = { ...process.env, ...overrides };
  for (const key of ["RESUME_LOCAL_PATH", "RESUME_REPOSITORY", "RESUME_REF"]) delete env[key];
  return env;
}

function run(cwd, ...args) {
  return execFileSync(process.execPath, args, {
    cwd, env: testEnv({ NODE_PATH: "" }), encoding: "utf8",
  });
}

function example() {
  return structuredClone(require("./presentation/profile.json"));
}

// Test inputs are fictional and supplied explicitly. Never infer fields from Markdown.
function compose(root, folder = path.join(root, "tests/fixtures"), profile = example(), activity, metadata = {}) {
  const dir = path.join(root, ".generated");
  fs.mkdirSync(dir, { recursive: true });
  const digest = data => require("node:crypto").createHash("sha256").update(data).digest("hex");
  function save(name, value) {
    const data = JSON.stringify(value);
    fs.writeFileSync(path.join(dir, name), data);
    return digest(data);
  }
  save("source.json", {
    ...metadata,
    markdownSha256: digest(fs.readFileSync(path.join(folder, "CV.md"))),
    profileSha256: save("profile.json", profile),
    activitySha256: activity && save("activity.json", activity),
  });
}

function buildLongProfile(root, counts, metadata) {
  const dir = path.resolve(root, "../long-profile");
  fs.mkdirSync(dir);
  const ids = Array.from({ length: 25 }, (_, i) => "job-" + i);
  const profile = example();
  profile.contacts.push(
    { icon: "phone", text: "+1 202 555 0100" },
    { icon: "linkedin", text: "LinkedIn" },
  );
  profile.highlights[0].detail = "Inclusive design";
  profile.highlights[1].detail = "Volunteer";
  profile.highlights.push({ label: "Award", title: "Mentor", detail: "Community" });
  profile.skills.unshift(
    { label: "AI agents", featured: true, tech: ["codex", "codex-cloud", "claude", "codex-cli", "opencode"] },
    { label: "Orchestration", featured: true, tech: ["mcp", "agent-skills", "agents-md", "subagents", "openai", "rag"] },
  );
  const work = profile.sections[0];
  work.items[0].tech.push("git");
  work.items = ids.map((id, i) => ({ ...work.items[0], id, title: "Test entry " + i }));
  const education = profile.sections.find(section => section.kind === "education");
  education.placement = "sidebar";
  profile.sections = [work, profile.sections[2], education];
  const prose = work.items.map(item => item.title + "\n" + item.description).join("\n\n");
  fs.writeFileSync(path.join(dir, "CV.md"), "# Alex Rivera\n\n" + prose);
  compose(root, dir, profile, counts && { start: "2025-01-05", counts }, metadata);
  run(root, "tools/build.js", "--profile", dir);
  return ids;
}

module.exports = { compose, testEnv, workspace, run, example, buildLongProfile };
