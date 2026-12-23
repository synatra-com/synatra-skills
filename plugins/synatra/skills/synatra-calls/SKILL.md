---
name: synatra-calls
description: "Read and manage Synatra CRM call records. Use when a user wants to find or inspect logged calls, record a call, update its outcome or linked CRM records, or delete a call record."
---

# Synatra Calls

## Canonical capabilities

<!-- synatra-capability-source -->
Follow the shared preflight once per task (`../shared/synatra-preflight.md` or installed `../.shared/synatra-preflight.md`, relative to the real skill directory). Prefer connected MCP. Use the live tool schema (compact: `synatra_search`) and skip CLI setup and discovery.

For writes and resumed tasks, follow `synatra-task-state.md` beside the resolved shared preflight. Reuse explicit authorization already given for the same concrete action; pass `--confirm yes` only when that action is authorized. A credential grant alone is not write authorization.

For CLI access, run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-calls --json` once during preflight.

Read [references/operations.generated.md](references/operations.generated.md) for CLI operations and request shapes.

## Workflow

1. Select the intended workspace explicitly and confirm that the requested operation is available on this connection. Never rely on a default workspace.
2. Use list filters to find the canonical call record when the user has not supplied a Synatra call ID. For get, update, and delete paths, pass the response/list `id` field as the `callId` input; never use the business-facing `callId` value such as `CALL-123` as the record path identifier.
3. Before a write, show the exact payload and obtain user approval before the call (CLI: then add `--confirm yes`). Preserve any assistant approval challenge returned by the API.
4. Report the canonical call ID and server result; distinguish changing a call record from actually placing a phone call.

## Request pattern

Use `"$SYNATRA_CLI" request --operation <operation-key> --env "$SYNATRA_WORKSPACE" --input '<json>' --json`. Place the response/list `id` at the top level under the input key `callId` for record-specific operations.

```bash
"$SYNATRA_CLI" request --operation calls.list --env "$SYNATRA_WORKSPACE" --input '{"contactId":"CONTACT-ID","limit":20}' --json
"$SYNATRA_CLI" request --operation calls.get --env "$SYNATRA_WORKSPACE" --input '{"callId":"CALL-ID"}' --json
"$SYNATRA_CLI" request --operation calls.create --env "$SYNATRA_WORKSPACE" --input '{"direction":"outbound","callDate":"2026-07-16T09:00:00Z","contactId":"CONTACT-ID","outcome":"connected"}' --confirm yes --json
```

Creating a call requires a direction and call date. Use canonical Synatra IDs for linked contacts, companies, deals, projects, leads, and owners; do not substitute provider-side identifiers.
