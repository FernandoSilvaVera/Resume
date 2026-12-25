const fs = require("node:fs");
const path = require("node:path");
const { toMarkdown } = require("../src/markdown/profile");

const destination = process.argv[2];
if (!destination || destination.startsWith("-")) {
  console.error("Choose a new folder. Example: npm run cv:new -- ../MyResume");
  process.exitCode = 1;
} else {
  const folder = path.resolve(destination);
  const section = (id, title) => ({ id, title, icon: id, items: [] });
  const document = toMarkdown({
    name: "Your name", role: "Your role", locale: "en", design: "compacto", color: "verde",
    contacts: [], highlights: [], skills: [], education: "", school: "", languages: "",
    sections: [section("experience", "Work experience"), section("freelance", "Freelance work"),
      section("projects", "Personal projects")],
  });
  fs.mkdirSync(folder);
  fs.writeFileSync(path.join(folder, "CV.md"), document);
  fs.writeFileSync(path.join(folder, ".gitignore"), "CV.backup.md\n.save-*/\n.env\n");
  fs.writeFileSync(path.join(folder, "AGENTS.md"), [
    "# Profile editing", "",
    "Edit [CV.md](CV.md) only with confirmed information. Preserve IDs and the CV language.",
    "Read the [section contract](https://github.com/FernandoSilvaVera/Resume/blob/master/docs/architecture/markdown.md).",
    "Keep images relative to the document. Never commit backups or private notes.",
    "Run `npm run cv:validate -- --profile PATH` in Resume with this folder as PATH.", "",
  ].join("\n"));
  console.log("Created " + path.join(folder, "CV.md"));
}
