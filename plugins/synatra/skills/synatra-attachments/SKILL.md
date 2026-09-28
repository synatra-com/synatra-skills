---
name: synatra-attachments
description: "Safely manage Synatra entity attachments with upload, list, signed download URL, link, and unlink operations. Use when a user wants to attach a local file, inspect files on a record, download one, reuse an existing attachment, remove a link, or explicitly delete an orphaned underlying file."
metadata:
  {
    "openclaw":
      {
        "emoji": "📎",
        "requires": { "bins": ["jq"] },
        "install":
          [
            {
              "id": "brew-jq",
              "kind": "brew",
              "formula": "jq",
              "bins": ["jq"],
              "label": "Install jq (brew)",
            },
          ],
      },
  }
---

# Synatra Attachments

## Canonical capabilities

<!-- synatra-capability-source -->
At the beginning of every task, canonicalize this skill directory with `pwd -P`, resolve the first existing preflight file from `../shared/synatra-preflight.md` (repository layout) or `../.shared/synatra-preflight.md` (installed plugin layout), and follow it completely before using local workspace state or making an API request. The preflight resolves and exports `SYNATRA_CLI`.

For writes and resumed tasks, follow `synatra-task-state.md` beside the resolved shared preflight. Reuse explicit authorization already given for the same concrete action; pass `--confirm yes` only when that action is authorized. A credential grant alone is not write authorization.

Run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-attachments --json` before treating operation support, required permissions, ownership, or transport maturity as factual. Do not maintain a separate endpoint or permission inventory in this skill; prose is only workflow, safety, and interpretation guidance.

Read [references/operations.generated.md](references/operations.generated.md) when selecting an exact operation or constructing a canonical CLI request command.

## Required workflow

1. Select the exact workspace and inspect live capabilities for the target entity type.
2. Resolve and verify the canonical entity type and ID with its owning skill. Verify a local upload path exists and record its filename, size, and content type.
3. List current attachments before a link, unlink, or potentially duplicate upload. Resolve the canonical `attachmentId`; if the file or target is ambiguous, present distinguishing details and stop before writing.
4. Show the exact file, entity, relationship, and consequence before approval. Treat unlinking a relationship and deleting the underlying stored file as separate consequences.
5. Execute only after explicit approval. Keep hard deletion disabled unless the user separately approves deleting the orphaned underlying file.
6. Re-list the entity attachments after a write and report the observed final state.
7. Lead with the human outcome: file name, target record, link state, and whether the underlying file was retained or deleted. Report partial completion precisely.

## Upload lifecycle

An upload is complete only after all of these steps succeed:

1. Create the entity-specific upload URL using the exact filename, size, content type, and optional checksum.
2. Upload the bytes to the returned signed URL using every returned header before it expires.
3. Confirm the upload with the returned `attachmentId` and `confirmToken`.
4. List the target entity and verify the attachment is present and no longer pending.

The bundled `upload` command performs this lifecycle. If byte transfer succeeds but confirmation fails, do not claim the file is attached and do not blindly create another upload. Re-list with pending items, report the partial state, and recover from the returned identifiers when possible.

Signed upload and download URLs are temporary bearer credentials. Do not expose them in ordinary responses, persist them in notes, or reuse them after expiry. Give the user the URL only when they requested it and include its expiry when returned.

## Unlink versus delete

- Default to `hardDeleteIfOrphan: false`. This removes only the relationship and retains the stored attachment if it becomes orphaned.
- Use `hardDeleteIfOrphan: true` only when the user explicitly approves both unlinking from the named entity and permanently deleting the underlying file if no links remain.
- After unlink, report the server's `unlinked`, `orphaned`, and `deletedAttachment` results. Never describe an unlink as a deletion unless `deletedAttachment` is true.

## Helper examples

```bash
# Read current state
skills/synatra-attachments/scripts/synatra-attachments.sh --env "$SYNATRA_WORKSPACE" list --entity-type task --entity-id TASK_UUID

# Upload, confirm, and then verify with list
skills/synatra-attachments/scripts/synatra-attachments.sh --env "$SYNATRA_WORKSPACE" --confirm yes upload --entity-type task --entity-id TASK_UUID --file ./proposal.pdf

# Create a temporary signed download URL
skills/synatra-attachments/scripts/synatra-attachments.sh --env "$SYNATRA_WORKSPACE" download-url ATTACHMENT-ID --entity-type task --entity-id TASK_UUID

# Link an existing attachment
skills/synatra-attachments/scripts/synatra-attachments.sh --env "$SYNATRA_WORKSPACE" --confirm yes link ATTACHMENT-ID --entity-type deal --entity-id DEAL-42 --relationship reference

# Unlink while retaining an orphaned underlying file (the safe default)
skills/synatra-attachments/scripts/synatra-attachments.sh --env "$SYNATRA_WORKSPACE" --confirm yes unlink ATTACHMENT-ID --entity-type task --entity-id TASK_UUID

# Permanently delete the stored file if this unlink makes it orphaned; requires separate explicit approval
skills/synatra-attachments/scripts/synatra-attachments.sh --env "$SYNATRA_WORKSPACE" --confirm yes unlink ATTACHMENT-ID --entity-type task --entity-id TASK_UUID --hard-delete-if-orphan true
```

For “create a task with files”, create and verify the task with `synatra-tasks`, upload each file, then list the task attachments. If one file fails, name the successful and failed files separately instead of rolling them into a single success claim.

Common actionable server errors include `UNSUPPORTED_ENTITY_TYPE`, `ENTITY_NOT_FOUND`, `ATTACHMENT_TOO_LARGE`, `ATTACHMENT_EXTENSION_BLOCKED`, `ENTITY_ATTACHMENT_LIMIT_REACHED`, and `APPROVAL_REQUIRED`.
