---
name: synatra-calls
description: "Read and manage Synatra CRM call records through synatra-cli. Use when a user wants to find or inspect logged calls, record a call, update its outcome or linked CRM records, or delete a call record."
---

# Synatra Calls

## Canonical capabilities

<!-- synatra-capability-source -->
At the beginning of every task, canonicalize this skill directory with `pwd -P`, resolve the first existing preflight file from `../shared/synatra-preflight.md` (repository layout) or `../.shared/synatra-preflight.md` (installed plugin layout), and follow it completely before using local workspace state or making an API request. The preflight resolves and exports `SYNATRA_CLI`.

For writes and resumed tasks, follow `synatra-task-state.md` beside the resolved shared preflight. Reuse explicit authorization already given for the same concrete action; pass `--confirm yes` only when that action is authorized. A credential grant alone is not write authorization.

Run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-calls --json` before treating operation support, required permissions, ownership, or transport maturity as factual. Do not maintain a separate endpoint inventory in this skill.

Read [references/operations.generated.md](references/operations.generated.md) when selecting an exact operation or constructing a canonical CLI request command.

## Workflow

1. Select the intended workspace explicitly, set `SYNATRA_WORKSPACE` to its configured name, and confirm that the requested operation is CLI-live. Never rely on a default workspace.
2. Use list filters to find the canonical call record when the user has not supplied a Synatra call ID. For get, update, and delete paths, pass the response/list `id` field as the CLI `callId`; never use the business-facing `callId` value such as `CALL-123` as the record path identifier.
3. Before a write, show the exact payload and obtain user approval before adding `--confirm yes`. Preserve any assistant approval challenge returned by the API.
4. Report the canonical call ID and server result; distinguish changing a call record from actually placing a phone call.

## CLI pattern

Use `"$SYNATRA_CLI" request --operation <operation-key> --env "$SYNATRA_WORKSPACE" --input '<json>' --json`. Place the response/list `id` at the top level under the input key `callId` for record-specific operations.

```bash
"$SYNATRA_CLI" request --operation calls.list --env "$SYNATRA_WORKSPACE" --input '{"contactId":"CONTACT-ID","limit":20}' --json
"$SYNATRA_CLI" request --operation calls.get --env "$SYNATRA_WORKSPACE" --input '{"callId":"CALL-ID"}' --json
"$SYNATRA_CLI" request --operation calls.create --env "$SYNATRA_WORKSPACE" --input '{"direction":"outbound","callDate":"2026-07-16T09:00:00Z","contactId":"CONTACT-ID","outcome":"connected"}' --confirm yes --json
```

Creating a call requires a direction and call date. Use canonical Synatra IDs for linked contacts, companies, deals, projects, leads, and owners; do not substitute provider-side identifiers.
