# Resume

Build a static CV from JSON. [Live CV](https://cv.fernandosilvavera.com/) · [Compare designs](https://cv.fernandosilvavera.com/comparar.html)

With Node 22, run `npm run cv:init`, edit `profile/cv.json` and run `npm start`. Open [localhost](http://127.0.0.1:8080/). Publish only `public/`. Use `npm run starter` for a standalone folder with fictional data.

| Directory | Purpose |
| --- | --- |
| `.agents/` | Coding skills |
| `.github/` | Pull request workflow |
| `docs/` | Architecture and contributor guides |
| `template/` | Shared HTML, icons and example |
| `profiles/` | Published reference data |
| `scripts/` | Generator, catalogs, PDF and tests |
| `site/` | Reference site and browser assets |
| `legacy/bootstrap/` | Historical Bootstrap theme |

To rebuild the historical theme, run `npm ci --prefix legacy/bootstrap` and `npm run build:legacy`.

[Setup and PDF](template/README.md) · [Project guide](docs/README.md) · [Contributing](docs/development/workflow.md) · [License](LICENSE)
