# Customize your CV

Use Node 22. Web generation requires no install.

## Choose one CV

- New profile. Copy `profiles/template/` including `.gitignore` into a **new** sibling folder. Set `RESUME_LOCAL_PATH=../MyCV` in the engine's ignored `.env` using the actual folder name.
- Existing profile. Connect the folder that contains `CV.md`. Preserve its assets. Keep a backup before editing.
- Portable starter. Edit `profiles/local/CV.md`. It starts with blank sections.
- Demo. Run `npm run build -- --profile profiles/example` and `npm run serve`. This selection lasts for one build.

## Edit and preview

Follow `profiles/example/CV.md` for syntax. Replace the name and role, use `locale: es` for Spanish and localize section titles. Use catalog keys from `src/catalog/`. Keep photos and logos relative to the document. Daily counts go in the optional Contributions block.

Run `npm run cv:validate` and `npm start`. Open the printed local URL. Stop the server before switching tools. Use `npm run editor` for an optional visual editor. **Save CV** updates the selected Markdown and keeps `CV.backup.md` beside it.

Use the [gallery](http://127.0.0.1:8080/comparar.html?view=gallery) to compare saved designs. Set `design` and `color` in Markdown or try `?design=tecnico&color=azul` in the preview.

## PDF

The floating button opens print by default. Choose A4, zero margins and background graphics. Disable browser headers and footers.

For direct downloads install Playwright with `npm install --no-save --ignore-scripts playwright` and Chromium with `npx playwright install chromium` or set `CHROME_PATH`. For calendar hints install PyMuPDF with `python3 -m pip install PyMuPDF` in a virtual environment. Run `npm run pdf` last. Review with `npm run serve`. A regular build clears local downloads.

See LICENSE and the bundled font notices. Icons include [Simple Icons](https://github.com/simple-icons/simple-icons) and [Devicon](https://github.com/devicons/devicon).
