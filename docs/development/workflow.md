# Pull request workflow

Branch from the latest default branch of the target repository (`master` for Resume, `main` for MyResume). For biography changes, stage only CV.md and approved images. Verify facts, links, privacy and the asset diff. Keep one reviewable outcome per branch.

```mermaid
flowchart LR
  A[Branch] --> B[Commit and push]
  B --> C[Open PR]
  C --> D[Agent review]
  D --> E[Author triage and fixes]
  E --> F[Independent validation]
  F -->|Failed| E
  F -->|Passed| G[Merge and verify]
```

## Naming

Use `type/short-slug` or `type/issue-123-short-slug` for an existing GitHub issue. Use lowercase English and hyphens. Link the issue in the PR. Use `Closes #123` only when the change completes it.

Use `type(scope): imperative summary` for commits and PR titles. Scopes identify the affected module. Use `feat`, `fix`, `refactor`, `perf`, `test`, `docs`, `build`, `ci` or `chore`. Explain breaking changes in the body with `BREAKING CHANGE:` and migration steps.

- `fix/issue-42-print-margin` → `fix(pdf): remove the extra A4 margin`
- `chore/refresh-fonts` → `chore(web): refresh local font files`

## Architecture review

Apply the [shared rules](../../AGENTS.md#required-rules) and [PR checklist](../../.github/pull_request_template.md) before implementation and during review. A violation blocks merge. The reviewer cites the rule and affected path. The validator checks the final diff against the same rules even if the checklist is complete.

For removals, list the consumers checked and any migration. Compare generated output when publication is affected. Explain any compatibility code and when it can be deleted.

## Delivery

1. Commit and push coherent checkpoints as work progresses. Exclude local profiles and unrelated files. Open the PR when ready.
2. Keep the body short. Summarize impact, checks and issue links. Use a small Mermaid diagram when it clarifies a flow. For visible changes attach matched before and after images with fictional data, the same viewport and settings. Explain missing evidence.
3. A review subagent inspects the diff and posts concrete findings or a clean review on the PR, identifying the commit. The author evaluates each finding, fixes confirmed issues and explains any disagreement. Push fixes and reply with evidence.
4. A different subagent validates the latest commit, checks the fixes and posts results on the PR. Clearly identify agent roles even when sharing one GitHub account. Agent comments never replace required GitHub approvals.
5. Merge only the validated head after required checks pass and findings are resolved. Revalidate new commits. Verify the merged tree and deploy affected outputs within the authorized scope. Record the result.
