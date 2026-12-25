# Resume

Build a static CV from [Markdown](docs/architecture/sources.md). [Live CV](https://cv.fernandosilvavera.com/) · [Compare designs](https://cv.fernandosilvavera.com/comparar.html) · [Template gallery](https://cv.fernandosilvavera.com/comparar.html?view=gallery)

[MyResume](https://github.com/FernandoSilvaVera/MyResume) is a separate public example. Ask your agent to copy the [blank profile](profiles/template/) to a new folder and [connect it](docs/architecture/sources.md).

After connecting your CV, run `npm start` with Node 22. The [editor](docs/architecture/editor.md) is optional. For a demo, run `npm run build -- --profile profiles/example` and `npm run serve`.

| Directory | Purpose |
| --- | --- |
| `.agents/` | Coding skills |
| `.github/` | Pull request workflow |
| `docs/` | Architecture and contributor guides |
| `profiles/` | Fictional example and ignored local profiles |
| `src/` | CV modules and unit tests |
| `tools/` | Local server and build commands |
| `tests/` | Integration, browser and PDF checks |
| `public/` | Generated local site |
| `site/`, `starter/` | Reference build and portable export |

[Setup and PDF](docs/development/setup.md) · [Project guide](docs/README.md) · [Testing](docs/testing/README.md) · [CI](docs/ci/README.md) · [Contributing](docs/development/workflow.md) · [License](LICENSE)
