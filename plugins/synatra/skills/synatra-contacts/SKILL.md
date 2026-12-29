---
name: synatra-contacts
description: "Find, inspect, create, update, and delete Synatra CRM contacts. Use for known people and relationship records; resolve whether the user means an existing contact rather than a lead, company, or workspace user before writing."
---

# Synatra Contacts

## Canonical capabilities

<!-- synatra-capability-source -->
Follow the shared preflight once per task (`../shared/synatra-preflight.md` or installed `../.shared/synatra-preflight.md`, relative to the real skill directory). Prefer connected MCP. Use the live tool schema (compact: `synatra_search`) and skip CLI setup and discovery.

For writes and resumed tasks, follow `synatra-task-state.md` beside the resolved shared preflight. Reuse explicit authorization already given for the same concrete action; pass `--confirm yes` only when that action is authorized. A credential grant alone is not write authorization.

For CLI access, run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-contacts --json` once during preflight.

Read [references/operations.generated.md](references/operations.generated.md) for CLI operations and request shapes.

Use contacts only through the verified Synatra connection. Prefer `synatra-context` when the user wants person-centred operational context rather than a contact record or contact write.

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

<!-- mcp:omit -->
```bash
"$SYNATRA_CLI" request --operation <generated-operation-key> --env "$SYNATRA_WORKSPACE" --input '<generated-input-json>' --json
```

Add `--confirm yes` only after approval. The bundled `scripts/synatra-contacts.sh` is a compatibility launcher for the same CLI syntax; it has no separate contact contract.
<!-- /mcp:omit -->
<!-- mcp:only
Call the tool for the operation: the operation key with `.` replaced by `_`, for example `contacts_list`. Take the inputs from its live schema. Write only after approval.
-->

## Lifecycle stage

To move a contact to another lifecycle stage, first resolve the target stage ID from `lifecycle.pipelines.list` with `objectType: "contact"` (see `synatra-pipelines`).

```bash
"$SYNATRA_CLI" request --operation lifecycle.pipelines.list --env "$SYNATRA_WORKSPACE" --input '{"objectType":"contact"}' --json
```

Then update the contact with `contacts.update`, passing `lifecycleStageId`. You may send `lifecycleStageId` on its own or alongside other contact fields. Omit `lifecyclePipelineId` to stay in the contact's current pipeline; pass `lifecyclePipelineId` together with `lifecycleStageId` when moving to a stage in a different pipeline (sending `lifecyclePipelineId` without `lifecycleStageId` is refused).

```bash
"$SYNATRA_CLI" request --operation contacts.update --env "$SYNATRA_WORKSPACE" --input '{"contactId":"<contactId>","lifecycleStageId":"<stageId>"}' --confirm yes --json
```

Moves run through the canonical lifecycle path, so pipeline transition rules, required fields, permissions, history and automations all apply.

## Change history

To answer who changed a field on a contact and when, use `change_history.record.list` with `objectType: "contact"` and the record's id as `entityId` (MCP `change_history_record_list`). The `synatra-capabilities` skill describes the filters and paging.

## Integration-mastered contacts

To remove integration ownership from an `external_master` contact so it can be edited or deleted in Synatra (without mutating the remote provider), use `contacts.unlink_integration` (requires the contacts write permission and write access to the contact). Omit `source` and `configId` to unlink all connected integrations, or pass both together to unlink one connection. `suppressReimport` defaults to `true` so future inbound syncs skip the unlinked provider ID; inspect or clear active suppressions with `externalIdentities.suppressions.list` and `externalIdentities.suppressions.clear`.
