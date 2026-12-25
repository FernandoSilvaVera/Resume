# Resume

Build a static CV from [Markdown](docs/architecture/sources.md) or JSON. [Live CV](https://cv.fernandosilvavera.com/) · [Compare designs](https://cv.fernandosilvavera.com/comparar.html) · [Template gallery](https://cv.fernandosilvavera.com/comparar.html?view=gallery)

[MyResume](https://github.com/FernandoSilvaVera/MyResume) is a separate public example. Ask your agent to copy the [blank profile](profiles/template/) to a new folder and [connect it](docs/architecture/sources.md).

With Node 22, run `npm run editor` and open [the local editor](http://127.0.0.1:8080/). [See the editor](docs/architecture/editor.md).

For JSON editing, run `npm run cv:init`, edit `profiles/local/cv.json` and run `npm start`. Open [localhost](http://127.0.0.1:8080/). Publish only `public/`. Use `npm run starter` for a standalone folder with fictional data.

| Directory | Purpose |
| --- | --- |
| `.agents/` | Coding skills |
| `.vscode/` | Profile suggestions and validation |
| `.github/` | Pull request workflow |
| `docs/` | Architecture and contributor guides |
| `profiles/` | Fictional example and ignored local profiles |
| `src/` | CV modules and unit tests |
| `tools/` | Local server and build commands |
| `tests/` | Integration, browser and PDF checks |
| `public/` | Generated local site |
| `site/`, `starter/` | Reference build and portable export |

[Setup and PDF](docs/development/setup.md) · [Project guide](docs/README.md) · [Testing](docs/testing/README.md) · [CI](docs/ci/README.md) · [Contributing](docs/development/workflow.md) · [License](LICENSE)
