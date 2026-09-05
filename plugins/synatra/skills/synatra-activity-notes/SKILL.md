---
name: synatra-activity-notes
description: "Create and update notes attached to Synatra CRM or project records through synatra-cli. Use when a user wants to record a durable activity note, pin or resolve a note, change its visibility, or update its content. Do not use for Synatra Notebook pages or entity comment threads."
---

# Synatra Activity Notes

## Canonical capabilities

<!-- synatra-capability-source -->
At the beginning of every task, canonicalize this skill directory with `pwd -P`, resolve the first existing preflight file from `../shared/synatra-preflight.md` (repository layout) or `../.shared/synatra-preflight.md` (installed plugin layout), and follow it completely before using local workspace state or making an API request. The preflight resolves and exports `SYNATRA_CLI`.

For writes and resumed tasks, follow `synatra-task-state.md` beside the resolved shared preflight. Reuse explicit authorization already given for the same concrete action; pass `--confirm yes` only when that action is authorized. A credential grant alone is not write authorization.

Run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-activity-notes --json` before treating operation support, required permissions, ownership, or transport maturity as factual. Do not maintain a separate endpoint inventory in this skill.

Read [references/operations.generated.md](references/operations.generated.md) when selecting an exact operation or constructing a canonical CLI request command.

## Workflow

1. Select the intended workspace explicitly, set `SYNATRA_WORKSPACE` to its configured name, and distinguish an activity note from a Notebook page or threaded entity comment. Never rely on a default workspace.
2. Resolve the target to a canonical Synatra entity ID. Prefer the target-specific ID field when available; otherwise provide both `entityType` and `entityId`.
3. Show the note content, target, visibility, mentions, and pin/resolution changes before writing.
4. Obtain user approval before adding `--confirm yes`, then preserve any assistant approval challenge returned by the API.
5. Report the returned note ID and server result.

## CLI pattern

All current activity-note operations are writes. Use `"$SYNATRA_CLI" request --operation <operation-key> --env "$SYNATRA_WORKSPACE" --input '<json>' --confirm yes --json` only after approval.

```bash
"$SYNATRA_CLI" request --operation notes.create --env "$SYNATRA_WORKSPACE" --input '{"body":"Customer approved the revised scope.","dealId":"DEAL-ID","visibility":"team"}' --confirm yes --json
"$SYNATRA_CLI" request --operation notes.update --env "$SYNATRA_WORKSPACE" --input '{"noteId":"NOTE-ID","isResolved":true}' --confirm yes --json
```

Do not put secrets or credentials in note content. Mentioned users must be canonical workspace user IDs.
