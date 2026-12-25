# Resume

Build a static CV from JSON. [Live CV](https://cv.fernandosilvavera.com/) · [Compare designs](https://cv.fernandosilvavera.com/comparar.html)

With Node 22, run `npm run cv:init`, edit `profiles/local/cv.json` and run `npm start`. Open [localhost](http://127.0.0.1:8080/). Publish only `public/`. Use `npm run starter` for a standalone folder with fictional data.

| Directory | Purpose |
| --- | --- |
| `.agents/` | Coding skills |
| `.github/` | Pull request workflow |
| `docs/` | Architecture and contributor guides |
| `examples/` | Fictional starter profiles |
| `profiles/` | Reference data and ignored local profiles |
| `src/` | CV modules and unit tests |
| `tools/` | Local server and build commands |
| `tests/` | Cross-module and visual evidence |
| `public/` | Generated local site |
| `site/`, `starter/` | Reference build and portable export |
| `legacy/bootstrap/` | Historical Bootstrap theme |

To rebuild the historical theme, run `npm ci --prefix legacy/bootstrap` and `npm run build:legacy`.

[Setup and PDF](docs/development/setup.md) · [Project guide](docs/README.md) · [Contributing](docs/development/workflow.md) · [License](LICENSE)
