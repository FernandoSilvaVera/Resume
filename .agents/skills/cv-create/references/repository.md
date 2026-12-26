# Personal biography repository

Keep all rules, preferences and generated files in Resume. A new biography can stay local, use local Git, or have an authorized remote.

1. Choose a separate folder outside other working trees. Check for an existing repository, files and uncommitted changes before writing. For an existing biography use [cv-profile](../../cv-profile/SKILL.md). For an existing remote, verify its owner and [check it out](../../cv-connect/references/checkout.md) before adding anything.
2. Review the complete CV.md and [approved images](../../../../docs/architecture/content.md#images) with the owner. Check contact details, links, photo metadata and SVG contents. Keep originals, exports, credentials and interview notes out of the repository.
3. For a requested new Git repository, initialize the separate folder on `main`. Stage CV.md and each approved image by exact path. Check the staged changes, including filenames and ignored files, before committing. Never stage the parent folder or an unrelated change.
4. For a requested GitHub repository, verify the signed-in account, owner, name and visibility. Default to private when creating a remote. Only make the full history public with explicit permission. Check for a name collision. Create an empty repository without generated files. Verify its URL before adding the remote and pushing the intended branch. Never force-push or replace another origin.
5. Check the remote branch against the local commit and verify its file list. Record the credential-free URL and revision for the connection. If access fails, keep the local result and report the pending remote step. Check uncertain outcomes before retrying.

Repository visibility and publishing the CV website or a copy of the biography are separate decisions.
