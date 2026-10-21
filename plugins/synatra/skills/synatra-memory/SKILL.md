---
name: synatra-memory
description: "Set up or read notebook-backed SOUL, USER and current-programme briefs for personal agents, and read or maintain shared repo-scoped agent memory. Use for personal agent onboarding, startup context, durable lessons, corrections or memory setup. Use synatra-notebook for page edits and synatra-capture for product-assistant context captures."
---

# Synatra Memory

Shared agent memory is one curated store of short, durable lessons that every coding
agent on every device reads at session start. The plugin's `SessionStart` hook runs
`synatra memory bootstrap --hook`: it loads an explicitly configured private personal
brief, then the existing repo-scoped memory index plus fleet-wide lessons. Without a
personal binding it retains the existing memory behaviour. Clients that execute this
hook receive the context automatically; other clients run `"$SYNATRA_CLI" memory bootstrap`
before substantive work. Verify the actual session output rather than assuming hook
support from the client name. Do not reload an already-injected brief unless resuming
after a change or needing fresh programme state.

## Setup

`memory bootstrap` is the canonical startup entry point; `context bootstrap`
remains a compatibility alias. The standalone `memory index` command is unchanged.
For Codex automatic injection, review and trust the installed Synatra SessionStart
hook in the CLI's `/hooks` browser, then start a fresh session. Installation alone
does not trust a new or changed hook. The Codex hook passes the bounded output in
full; verify the brief is present before the model calls any tools.

Run the shared preflight in `../shared/synatra-preflight.md` (repository layout) or
`../.shared/synatra-preflight.md` (installed plugin layout); it resolves and exports
`SYNATRA_CLI`. The session-start context may give an absolute CLI path instead; either
works.

## Personal agent brief: SOUL, USER and current programmes

Use [references/personal-agent-brief.md](references/personal-agent-brief.md) for the
onboarding exercise, page templates, setup and fresh-session acceptance check.
The pages are user-facing notebook documents in the person's private workspace,
separate from the shared repository-memory store. Never put them in a fleet-wide
memory page or copy them into a repository.

Configure exact page IDs using the resolved CLI (these local configuration commands
are not MCP operation keys):

```bash
"$SYNATRA_CLI" context configure --env "$SYNATRA_WORKSPACE" \
  --soul <private-page-id> --user <private-page-id> --programmes <private-page-id> --confirm yes
"$SYNATRA_CLI" memory bootstrap
"$SYNATRA_CLI" context clear --confirm yes  # local binding/cache only; keeps notebook pages
```

The notebook skill owns creating/editing pages and verifying readback. The person
must authorise those changes and the local binding. Configure verifies the current
workspace grant, canonical item reads, explicit private placement and page budgets.
No scheduled work or extra action authority follows from a personal brief.

## MCP personal startup context

MCP clients use `auth_context_get({workspaceId})` for identity, saved formatting and
assistant preferences, plus the person's explicitly selected private notebook brief.
For compact MCP, discover `auth_context_get` with `synatra_search`, then call it with
`synatra_read`. Refresh when switching workspace or resuming dated work. Keep
`personalContext.promptContext` private; it grants no action authority. Scoped
assistant credentials receive `personalContext: null`.

After the person approves the exact source selection, use:

```javascript
auth_brief_update({
  workspaceId: "<current-granted-workspace>",
  brief: { workspaceId: "<private-source-workspace>", soul: "<page-id>", user: "<page-id>", programmes: "<optional-page-id>" }
})
```

Omit `programmes` if unused. The same personal connection must be granted both
workspaces. Pages must be active, explicitly private notebook documents owned by
the caller, within the 4k/4k/6k character budgets. Each read checks access and source
versions afresh. If any source is unavailable, the whole brief is withheld.
`auth_brief_update({workspaceId, brief: null})` clears the server selection without
deleting pages. This server selection is separate from the device-local CLI binding;
`context clear` clears only the latter. Existing `memory bootstrap` and shared memory
remain unchanged.

MCP server instructions ask clients to load this context. Injection before the first
turn requires the client's own session-start support; verify actual client output.

## First run: initialising the store

When the session-start context says Synatra memory is not set up, ask the user once, at a
natural pause and never mid-task:

> Do you want to initialise the Synatra memory system?

- **Yes** — create the store, then offer a page for the current repo:

  ```bash
  "$SYNATRA_CLI" memory init --confirm yes                 # add --env <alias> to pick the workspace
  "$SYNATRA_CLI" memory add-page --title "<Repo>" --repos <repo-name> --confirm yes
  ```

  `init` creates a notebook page titled `Agent memory — shared, curated` holding a
  `## Repo manifest` table and a linked `Fleet-wide` page scoped to `*` (every session).
  If the user has several workspaces (`"$SYNATRA_CLI" workspace list`), ask which one
  should hold the store — usually the team's shared workspace, not a personal one.
  `<repo-name>` is the git remote basename or the repo's top-level directory name.
- **No** — `"$SYNATRA_CLI" memory init --decline`. This device stops offering; `init`
  clears the marker later if they change their mind.

Do not build the store by hand with notebook commands. The index follows links written
in page bodies, not the notebook's parent field, so a page made with
`notebook create --parent-id` alone is invisible. `add-page` writes the page, its
manifest row, and its parent link together.

## Reading

```bash
"$SYNATRA_CLI" memory index            # scoped to the repo at cwd
"$SYNATRA_CLI" memory index --all      # every page
"$SYNATRA_CLI" memory show <slug>...   # full entries
"$SYNATRA_CLI" memory pages            # page tree, repo scopes, counts
```

Open an entry with `show` before relying on it. File, flag, and function names in a
memory are dated claims; re-verify them against the code.

## Writing

Save only durable, non-obvious lessons: a correction the user made, a trap that cost
time, a decision and its reason, a standing preference. Skip anything the repo or git
history already records, PR logs, and one-off debugging noise. Never store secrets.

```bash
"$SYNATRA_CLI" memory add --page "<page>" --slug <kebab-slug> --type feedback \
  --desc "<one line, max 140 chars>" --file body.md --confirm yes
"$SYNATRA_CLI" memory update <slug> [--type T] [--desc D] [--file F] --confirm yes
"$SYNATRA_CLI" memory remove <slug> --confirm yes
"$SYNATRA_CLI" memory add-page --title "<Title>" --under "<Parent page>" --confirm yes   # sub-page
```

- Types: `user` (who the user is), `feedback` (how to work, corrections), `project`
  (ongoing constraints), `reference` (pointers to external resources).
- The body gives the lesson, then `**Why:**` and `**How to apply:**`. Use `###` or lower
  headings only; level-2 headings are refused.
- Write to the page for the repo the lesson applies to; use `Fleet-wide` only when it
  applies everywhere. Update or remove a stale memory instead of adding a near-duplicate.
- Every write needs `--confirm yes` and follows the shared write-authorization rules:
  saving a memory the user asked for is authorized; inventing one mid-task is not.
- The server's secret filter rewrites credential-looking text to `[REDACTED]`; the CLI
  refuses such a write. Describe the credential instead of pasting it, then retry.
