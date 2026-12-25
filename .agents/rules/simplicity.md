# Simplicity

1. Identify the requested outcome. Reuse an existing capability if it meets the need.
2. Handle one-off judgments directly. Put recurring reasoning in a focused skill.
3. Add code only for a repeatable technical operation with a verifiable result. Explain the need and test the behavior in the same PR.
4. Give each rule, contract and command one owner. Link to it from other guides.
5. Check callers, generated output and release files before removing a path. Remove unused dependencies, assets, commands and configuration in scope. Keep licenses with retained assets.
6. Retire superseded behavior with its consumers. Document migrations and preserve user data. Keep compatibility code only for a verified consumer with an explicit removal condition.

Reject speculative alternatives, duplicated management paths and automation that imitates agent judgment.
