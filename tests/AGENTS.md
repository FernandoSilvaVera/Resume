# Test changes

Follow [the test map](../docs/testing/README.md). Place unit tests next to their module. Put cross-module behavior in the matching suite here. Reuse [isolated workspaces](fixtures/workspace.cjs) and fictional data. Keep generated files outside the checkout.

Use one failing case to reproduce a regression. Check the behavior after the fix, then run the affected suite. Assert the real PDF when testing downloads. Capture before and after images for visible changes with the same viewport and profile. Link them in the PR as evidence.
