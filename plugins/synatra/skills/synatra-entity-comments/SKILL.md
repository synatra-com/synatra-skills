---
name: synatra-entity-comments
description: "Read and manage generic comments attached to Synatra entities, including tasks, through synatra-cli. Use when a user wants to inspect any record's comment thread, add a comment or reply, edit or resolve a comment, mention workspace users, or delete a comment. Do not use for Synatra Notebook pages or standalone activity notes."
---

# Synatra Entity Comments

## Canonical capabilities

<!-- synatra-capability-source -->
At the beginning of every task, canonicalize this skill directory with `pwd -P`, resolve the first existing preflight file from `../shared/synatra-preflight.md` (repository layout) or `../.shared/synatra-preflight.md` (installed plugin layout), and follow it completely before using local workspace state or making an API request. The preflight resolves and exports `SYNATRA_CLI`.

For writes and resumed tasks, follow `synatra-task-state.md` beside the resolved shared preflight. Reuse explicit authorization already given for the same concrete action; pass `--confirm yes` only when that action is authorized. A credential grant alone is not write authorization.

Run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-entity-comments --json` before treating operation support, required permissions, ownership, or transport maturity as factual. Do not maintain a separate endpoint inventory in this skill.

Read [references/operations.generated.md](references/operations.generated.md) when selecting an exact operation or constructing a canonical CLI request command.

## Workflow

1. Select the intended workspace explicitly, set `SYNATRA_WORKSPACE` to its configured name, and resolve the target to a canonical `entityType` and `entityId`. Never rely on a default workspace.
2. Read the existing thread before replying or changing a comment so the action is applied in context.
3. Show the exact content, target, parent relationship, mentions, resolution change, or deletion before a write.
4. Obtain user approval before adding `--confirm yes`; preserve any assistant approval challenge returned by the API.
5. Report the affected comment ID and server result.

## CLI pattern

Use `"$SYNATRA_CLI" request --operation <operation-key> --env "$SYNATRA_WORKSPACE" --input '<json>' --json`. Read filters are top-level GET inputs; `commentId` is a top-level path parameter for record-specific writes.

```bash
"$SYNATRA_CLI" request --operation comments.list --env "$SYNATRA_WORKSPACE" --input '{"entityType":"deal","entityId":"DEAL-ID","includeResolved":false}' --json
"$SYNATRA_CLI" request --operation comments.create --env "$SYNATRA_WORKSPACE" --input '{"entityType":"deal","entityId":"DEAL-ID","content":"Please confirm the revised close date."}' --confirm yes --json
"$SYNATRA_CLI" request --operation comments.update --env "$SYNATRA_WORKSPACE" --input '{"commentId":"COMMENT-ID","isResolved":true}' --confirm yes --json
```

Use `parentCommentId` or `parentNoteId` only when the user intends a reply. Mentioned users must be canonical workspace user IDs. Do not put secrets or credentials in comment content.
