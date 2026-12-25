# Commands

| Command | Result |
| --- | --- |
| `npm run cv:new -- ../MyResume` | Create a blank Markdown profile in a new directory |
| `npm run cv:init` | Create a local profile if missing |
| `npm run cv:validate` | Check the profile without publishing files |
| `npm run editor` | Edit a local CV with live previews and explicit saves |
| `npm start` | Build and serve the local CV |
| `npm run serve` | Serve the existing local build without changing PDFs |
| `npm run build` | Render the local CV in public/ |
| `npm run pdf` | Generate all local downloads |
| `npm run starter` | Create a standalone source folder |
| `npm run build:site` | Render the reference web pages |
| `npm run pdf:site` | Rebuild reference pages and all design PDFs |
| `npm run styles` | Recompile the Tailwind preview |
| `npm test` | Run unit tests |
| `npm run test:integration` | Check links, builds and standalone export |
| `npm run test:starter` | Check the isolated export only |
| `npm run test:browser` | Test preview and print behavior in Chrome |
| `npm run test:pdf` | Check geometry and generated PDFs |
| `npm run verify` | Run unit, integration, export and browser checks |
| `npm run ci:fast` | Run unit, integration and compiled CSS checks |
| `npm run ci` | Reproduce all code checks, including browser and PDF |
| `npm run ci:release` | Generate and check the reference release |
| `npm run check:site` | Recheck a generated reference site |

See [setup](setup.md) for user requirements and [releases](../deployment/README.md) for development dependencies.
