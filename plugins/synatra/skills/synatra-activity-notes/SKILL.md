---
name: synatra-activity-notes
description: "Create and update notes attached to Synatra CRM or project records. Use when a user wants to record a durable activity note, pin or resolve a note, change its visibility, or update its content. Do not use for Synatra Notebook pages or entity comment threads."
---

# Synatra Activity Notes

## Canonical capabilities

<!-- synatra-capability-source -->
Follow the shared preflight once per task (`../shared/synatra-preflight.md` or installed `../.shared/synatra-preflight.md`, relative to the real skill directory). Prefer connected MCP. Use the live tool schema (compact: `synatra_search`) and skip CLI setup and discovery.

For writes and resumed tasks, follow `synatra-task-state.md` beside the resolved shared preflight. Reuse explicit authorization already given for the same concrete action; pass `--confirm yes` only when that action is authorized. A credential grant alone is not write authorization.

For CLI access, run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-activity-notes --json` once during preflight.

Read [references/operations.generated.md](references/operations.generated.md) for CLI operations and request shapes.

## Workflow

1. Select the intended workspace explicitly and distinguish an activity note from a Notebook page or threaded entity comment. Never rely on a default workspace.
2. Resolve the target to a canonical Synatra entity ID. Prefer the target-specific ID field when available; otherwise provide both `entityType` and `entityId`.
3. Show the note content, target, visibility, mentions, and pin/resolution changes before writing.
4. Obtain user approval before the write (CLI: then add `--confirm yes`), and preserve any assistant approval challenge returned by the API.
5. Report the returned note ID and server result.

## Request pattern

All current activity-note operations are writes. Make a call only after approval.

<!-- mcp:omit -->
Use `"$SYNATRA_CLI" request --operation <operation-key> --env "$SYNATRA_WORKSPACE" --input '<json>' --confirm yes --json` only after approval.
<!-- /mcp:omit -->

```bash
"$SYNATRA_CLI" request --operation notes.create --env "$SYNATRA_WORKSPACE" --input '{"body":"Customer approved the revised scope.","dealId":"DEAL-ID","visibility":"team"}' --confirm yes --json
"$SYNATRA_CLI" request --operation notes.update --env "$SYNATRA_WORKSPACE" --input '{"noteId":"NOTE-ID","isResolved":true}' --confirm yes --json
```

Do not put secrets or credentials in note content. Mentioned users must be canonical workspace user IDs.
