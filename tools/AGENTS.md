# Generator

Keep file access inside the selected profile. Escape rendered text and validate links. Keep builds and previews read-only with respect to the selected source. Serve only generated files. Local builds discard stale local PDF downloads. Use `npm run serve` to inspect a completed PDF build.

For [CI checks](../docs/ci/README.md), keep fast validation read-only. Only the release command should generate the reference site. Run release checks in a clean checkout.
