---
name: synatra-memory
description: "Read, save, and set up shared agent memory in Synatra: durable, repo-scoped lessons (corrections, traps, decisions, preferences) every coding agent sees at session start. Use when the session-start context offers to initialise Synatra memory, when the user says 'remember this for next time' or 'save that lesson', when a memory in the index needs reading, fixing, or retiring, or when a new repo needs its own memory page. Use synatra-capture for assistant context captures and synatra-notebook for user-facing documents."
---

# Synatra Memory

Shared agent memory is one curated store of short, durable lessons that every coding
agent on every device reads at session start. The Synatra plugin's `SessionStart` hook
runs `synatra memory index --hook`, which injects the index of the memories scoped to
the repo the session is working in, plus the fleet-wide ones. It works like a
per-folder `CLAUDE.md` that lives in Synatra instead of in the repo. That hook is
Claude Code only: Codex and other agents run `"$SYNATRA_CLI" memory index` themselves
before substantive work.

## Setup

Run the shared preflight in `../shared/synatra-preflight.md` (repository layout) or
`../.shared/synatra-preflight.md` (installed plugin layout); it resolves and exports
`SYNATRA_CLI`. The session-start context may give an absolute CLI path instead; either
works.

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
