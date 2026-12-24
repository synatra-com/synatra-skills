---
name: synatra-segments
description: "Create and publish Synatra static audience segments and read their members. Use when a user wants to build an audience from canonical Synatra records, replace a static membership snapshot, upload it in batches, or inspect published segment members."
---

# Synatra Segments

## Canonical capabilities

<!-- synatra-capability-source -->
Follow the shared preflight once per task (`../shared/synatra-preflight.md` or installed `../.shared/synatra-preflight.md`, relative to the real skill directory). Prefer connected MCP. Use the live tool schema (compact: `synatra_search`) and skip CLI setup and discovery.

For writes and resumed tasks, follow `synatra-task-state.md` beside the resolved shared preflight. Reuse explicit authorization already given for the same concrete action; pass `--confirm yes` only when that action is authorized. A credential grant alone is not write authorization.

For CLI access, run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-segments --json` once during preflight.

Read [references/operations.generated.md](references/operations.generated.md) for CLI operations and request shapes.

## Workflow

1. Select the intended workspace explicitly and confirm that the requested operation is available on this connection. Never rely on a default workspace.
2. Resolve every member to a canonical Synatra entity ID and keep one object type per segment.
3. Preview the member count and IDs, remove duplicates, and verify that the source is a complete membership set before replacing or publishing a snapshot.
4. Obtain user approval before every write (CLI: add `--confirm yes` only after approval).
5. Read the published members after the final write and verify the reported count.

## Request pattern

Use `"$SYNATRA_CLI" request --operation <operation-key> --env "$SYNATRA_WORKSPACE" --input '<json>' --json`. Place `segmentId` at the top level and body fields alongside it.

```bash
"$SYNATRA_CLI" request --operation segments.create --env "$SYNATRA_WORKSPACE" --input '{"objectType":"contact","name":"Current customers"}' --confirm yes --json
"$SYNATRA_CLI" request --operation segments.listMembers --env "$SYNATRA_WORKSPACE" --input '{"segmentId":"SEGMENT-ID","pageSize":50}' --json
```

Operation availability and transport status come from the capability registry. The registry declares the `objectType` values for `segments.create`. It does not declare batch limits or replacement/finalization fields, so treat all of those as server-validated until canonical field-level schemas are available. Never describe a partial membership set as complete merely to pass server validation; stop and report the missing evidence instead.
