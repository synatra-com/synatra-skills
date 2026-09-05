---
name: synatra-contacts
description: "Find, inspect, create, update, and delete Synatra CRM contacts through the canonical CLI capability layer. Use for known people and relationship records; resolve whether the user means an existing contact rather than a lead, company, or workspace user before writing."
---

# Synatra Contacts

## Canonical capabilities

<!-- synatra-capability-source -->
At the beginning of every task, canonicalize this skill directory with `pwd -P`, resolve the first existing preflight file from `../shared/synatra-preflight.md` (repository layout) or `../.shared/synatra-preflight.md` (installed plugin layout), and follow it completely before using local workspace state or making an API request. The preflight resolves and exports `SYNATRA_CLI`.

For writes and resumed tasks, follow `synatra-task-state.md` beside the resolved shared preflight. Reuse explicit authorization already given for the same concrete action; pass `--confirm yes` only when that action is authorized. A credential grant alone is not write authorization.

Run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-contacts --json` before treating operation support, required permissions, ownership, or transport maturity as factual. Do not maintain a separate endpoint or permission inventory in this skill; prose is only workflow, safety, and interpretation guidance.

Read [references/operations.generated.md](references/operations.generated.md) when selecting an exact operation or constructing a canonical CLI request command.

Use contacts only through `synatra-cli`. Prefer `synatra-context` when the user wants person-centred operational context rather than a contact record or contact write.

## Required workflow

1. Select the exact workspace and inspect live capabilities.
2. Confirm the entity type. A contact is an established person record; do not silently treat a lead, company, or workspace user as the same object.
3. Resolve with the strongest supplied identifier, preferring exact email or phone over name and company context. Use the list operation to obtain the canonical `contactId`. If multiple records match, present distinguishing fields and stop before writing.
4. Before create, search for an existing contact using every strong identifier supplied. Before update or delete, get the complete current record.
5. Build the smallest create or patch payload. Show the workspace, person, exact fields changing, and before/after values; for delete, state that the contact record is being deleted rather than merely unlinked from another entity. Obtain explicit approval.
6. Execute the canonical operation, then re-read or search to verify the observed state. Treat `ok: false` or a conflicting record as a failed write.
7. Lead with the verified human result and changed fields. Use names and relevant company/email context; include canonical IDs only when useful for ambiguity or troubleshooting.

Never merge two plausible contacts or overwrite a strong identifier to resolve a duplicate without explicit direction. Provider-side IDs are lookup or integration inputs only when the generated contract asks for them.

## Canonical execution

```bash
"$SYNATRA_CLI" request --operation <generated-operation-key> --env "$SYNATRA_WORKSPACE" --input '<generated-input-json>' --json
```

Add `--confirm yes` only after approval. The bundled `scripts/synatra-contacts.sh` is a compatibility launcher for the same CLI syntax; it has no separate contact contract.
