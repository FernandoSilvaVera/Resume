# First CV checks

Use a fresh Resume clone per person. Start from the [README prompts](../../README.md#start-with-an-agent). Give each agent only the fictional brief, its inputs and an isolated working folder. Run locally without a hosted account or deployment.

| Case | Input | Verify |
| --- | --- | --- |
| Senior engineer | Git URL, two employers and a promotion | Save the connection. Preserve titles and team size. Keep the original biography intact. |
| Student | Interview, ongoing studies, no jobs | Create a local Git biography. Lead with education and omit unknown dates. |
| Freelancer | English brief with paid and personal projects | Separate client work from personal projects. Keep English labels. |
| Sales | Notes including a private line | Show confirmed skills in the sidebar. Exclude private notes and raw inputs. |
| Logistics | Git URL, custom skills, design and palette | Update a fictional metric on the remote. Check without local writes, then sync and retain appearance. |

For each case verify the chosen profile, source record, mobile preview, gallery, downloads and A4 page breaks. Check visible contrast and button overlap in addition to extracted text. Confirm the engine checkout stays clean and unrelated profiles never appear.

Use the [integration tests](../../tests/integration/new-profile.test.js) for deterministic connection and freshness checks and the [browser suite](../../tests/browser/preview.test.js) for layout. Run the independent agent trials again when onboarding guidance changes materially.
