# Profile sources

For a new profile, copy [the template](../../profiles/template/) including `.gitignore` into a new directory. Never replace an existing folder. Edit an existing profile in place. Replace placeholders, localize labels and remove unused sections before sharing.

Use Node 22. Run commands from Resume. See the [CV.md contract](markdown.md).

```mermaid
flowchart LR
  A[Local CV.md] --> C[Parse and validate]
  B[GitHub snapshot] --> C
  C --> D[Preview and PDF]
  E[Editor] -->|Explicit save| A
```

1. `npm run build -- --profile ../MyResume` overrides configuration for this command. A directory or its `CV.md` works.
2. `RESUME_LOCAL_PATH=../MyResume` selects a local Markdown directory across commands.
3. `RESUME_REPOSITORY=https://github.com/OWNER/REPO` selects a public, read-only snapshot. Set `RESUME_REF` to a branch, tag or commit. Default is `main`. Git reads only the document and referenced images from the fetched objects. No remote code runs.
4. Local builds and the editor default to `profiles/local/CV.md`. Missing input stops the command. Reference builds default to `profiles/example/CV.md`. Set a trusted local path before a real release.

Copy [the environment example](../../.env.example) to `.env`. Shell variables override matching file values. Keep backups and `.env` out of Git. A configured source that fails stops the build.

For editing, clone the data repository and run `npm run editor -- --profile ../MyResume`. The editor saves `CV.md` and keeps `CV.backup.md` beside it. Add that backup to the data repository's ignore file. Embedded contributions are preserved. Edit daily counts in the document. For a profile with no activity, omit the section. New images use paths relative to the document or its `static/` directory.

Use `npm run cv:validate` and `npm run pdf` with the same environment. Only trusted local sources may supply a reference release with static files. Serve the generated site, never the source directory.
