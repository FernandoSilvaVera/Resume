# Customize your CV

Use Node 22. Web generation requires no install.

## One Markdown file

Copy `profiles/template/` (including its ignore file) to a **new** sibling folder such as `../MyResume`. Use an existing profile in place. Open it with `npm run editor -- --profile ../MyResume`. For recurring use, set `RESUME_LOCAL_PATH=../MyResume` in the engine's ignored `.env`. Only commit approved content and public images to your profile repository. Markdown backups stay in `CV.backup.md`.

## Local editor

Run `npm run editor`. Open [the editor](http://127.0.0.1:8080/). Edit the profile, sidebar and sections. Use relative filenames for photos, company logos and activity. Select **Save CV** to update `profiles/local/cv.json` and rebuild `public/`. The previous version stays in `profiles/local/cv.backup.json`. Open **Gallery** to compare saved designs. Stop the editor with Ctrl+C before starting another local server.

## JSON editing

1. Run `npm run cv:init`. It preserves an existing `profiles/local/cv.json`.
2. Edit the local JSON. VS Code suggests fields and catalog keys after initialization. Run `npm run cv:validate` to check entries, links and local assets. Only `name` and `role` are required. Store images next to the file. Set `photo` to a relative filename or leave it empty for initials.
3. Run `npm start`. Open [the CV](http://127.0.0.1:8080/) or [the preview](http://127.0.0.1:8080/comparar.html). Rebuild after edits with `npm run build`.
4. Publish only `public/`. Keep a separate backup of your ignored local profile.

## Content

The example uses `"locale": "en"`. Set `"locale": "es"` for Spanish. Existing profiles without a locale keep Spanish labels. Profile text stays in the language you write.

Follow `profiles/example/cv.json`. Keep section IDs unique and update links when renaming anchors. Use `tech` keys from `src/catalog/technologies.json` and `sector` keys from `src/catalog/sectors.json`. Set `calendar` to an optional local file with a Sunday start and 1–371 daily counts, for example `{"start":"2025-01-05","counts":[0,1,2]}`.

Set `design` and `color` in JSON. Override either in a link such as `?design=tecnico&color=azul`. Open the [gallery](http://127.0.0.1:8080/comparar.html?view=gallery) to compare every template with your own data. Pick a color and select a layout for the full preview. Copy its design and color keys to your profile to make them permanent.

## PDF

The floating button opens print by default. Choose A4, zero margins and background graphics. Disable browser headers and footers.

For direct downloads install Playwright with `npm install --no-save --ignore-scripts playwright` and Chromium with `npx playwright install chromium` or set `CHROME_PATH`. For calendar hints install PyMuPDF with `python3 -m pip install PyMuPDF` in a virtual environment. Run `npm run pdf` last. Review with `npm run serve`. A regular build clears local downloads.

See LICENSE and the bundled font notices. Icons include [Simple Icons](https://github.com/simple-icons/simple-icons) and [Devicon](https://github.com/devicons/devicon).
