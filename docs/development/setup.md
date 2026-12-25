# Agent setup

Use Node 22. Web generation requires no install.

1. [Connect](../../.agents/skills/cv-connect/SKILL.md) an existing CV.md. Use the actual folder for `RESUME_LOCAL_PATH` in Resume's ignored `.env`. Check the identity, especially when using the public example.
2. [Compose](../../.agents/skills/cv-compose/SKILL.md) the [presentation](../architecture/content.md) in `.generated/`. Prepare new inputs whenever the source changes. Keep the source read-only.
3. Run `npm run cv:validate` and `npm start`. Check the printed loopback address. Compare the preview against the biography.
4. Use the [gallery](http://127.0.0.1:8080/comparar.html?view=gallery) to compare designs. Try `?design=tecnico&color=azul`. Save requested choices by recomposing.

## PDF

The floating button opens print by default. Choose A4, zero margins and background graphics. Disable browser headers and footers.

For direct downloads install Playwright with `npm install --no-save --ignore-scripts playwright` and Chromium with `npx playwright install chromium` or set `CHROME_PATH`. For calendar hints or icons with individual credits install PyMuPDF with `python3 -m pip install PyMuPDF` in a virtual environment. Run `npm run pdf` last. Review with `npm run serve`. A regular build clears local downloads.

See LICENSE and the bundled font notices. Icons include [Simple Icons](https://github.com/simple-icons/simple-icons) and [Devicon](https://github.com/devicons/devicon).
