# Agent setup

These steps are for the agent. Start with the [creation workflow](../../.agents/skills/cv-create/SKILL.md) or [update an existing profile](../../.agents/skills/cv-profile/SKILL.md).

Use Node 22. Web generation requires no install.

## Choose one CV

- New profile. Copy [the blank template](../../.agents/skills/cv-create/assets/template/) including `.gitignore` into a **new** sibling folder. Set `RESUME_LOCAL_PATH=../MyCV` in the engine's ignored `.env` using the actual folder name.
- Existing profile. Connect the folder that contains `CV.md`. Preserve its assets. Keep a backup before editing.
- Repository. Follow [checkout and update](../../.agents/skills/cv-create/references/checkout.md) before selecting the local folder.
- Public example. Use [MyResume](https://github.com/FernandoSilvaVera/MyResume) when the owner requests a demo. Keep it separate from personal profiles.

## Moving existing profiles

Keep any previous local profile or standalone copy intact. Connect its `profiles/local/CV.md` through `RESUME_LOCAL_PATH` or move a copy and its assets into a separate profile repository. Verify the result before changing any published files. For older JSON input follow the [migration guide](../architecture/profiles.md).

## Edit and preview

Follow the [Markdown format](../architecture/markdown.md). Replace the name and role, use `locale: es` for Spanish and localize section titles. Use catalog keys from `src/catalog/`. Keep photos and logos relative to the document. Daily counts go in the optional Contributions block.

Edit the selected CV.md directly. Review the diff, run `npm run cv:validate` and `npm start`. Check the printed loopback address. Stop the server before switching tools.

Use the [gallery](http://127.0.0.1:8080/comparar.html?view=gallery) to compare saved designs. Set `design` and `color` in Markdown or try `?design=tecnico&color=azul` in the preview.

## PDF

The floating button opens print by default. Choose A4, zero margins and background graphics. Disable browser headers and footers.

For direct downloads install Playwright with `npm install --no-save --ignore-scripts playwright` and Chromium with `npx playwright install chromium` or set `CHROME_PATH`. For calendar hints install PyMuPDF with `python3 -m pip install PyMuPDF` in a virtual environment. Run `npm run pdf` last. Review with `npm run serve`. A regular build clears local downloads.

See LICENSE and the bundled font notices. Icons include [Simple Icons](https://github.com/simple-icons/simple-icons) and [Devicon](https://github.com/devicons/devicon).
