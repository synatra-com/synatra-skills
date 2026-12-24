---
name: synatra-tasks
description: "Read and manage Synatra tasks, subtasks, milestones, assignments, status, dates, dependencies, labels, and linked CRM records. Use for task queries and writes, including multi-step work that combines task changes with project phases or other Synatra entities. Compose with synatra-projects for projects or phases and synatra-entity-comments for task comment threads."
metadata:
  {
    "openclaw":
      {
        "emoji": "✅",
        "requires": { "bins": ["synatra", "jq"] },
      },
  }
---

# Synatra Tasks

<!-- synatra-capability-source -->
Follow the shared preflight once per task (`../shared/synatra-preflight.md` or installed `../.shared/synatra-preflight.md`, relative to the real skill directory). Prefer connected MCP. Use the live tool schema (compact: `synatra_search`) and skip CLI setup and discovery.

For writes and resumed tasks, follow `synatra-task-state.md` beside the resolved shared preflight. Reuse explicit authorization already given for the same concrete action; pass `--confirm yes` only when that action is authorized. A credential grant alone is not write authorization.

For CLI access, run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-tasks --json` once during preflight.

Read [references/operations.generated.md](references/operations.generated.md) for CLI operations and request shapes. Read [references/procedure.md](references/procedure.md) before reading or changing tasks: it holds the shared task rules (paging, task numbers, details bodies, parents, assignees, reopening and order) that Aria and coworkers also follow. Do not maintain a parallel endpoint or permission inventory here.

## Workflow

1. Identify the intended workspace, confirm it in the authoritative discovery response and use that workspace throughout. Never rely on a default workspace or an unverified cached alias, and never choose a workspace from a task number's project key: keys and bare numbers are per workspace, and the same one can exist in several. When the user names a task but not its workspace, find the workspace first (see "Finding a task's workspace").
2. Resolve a display task number to the canonical task UUID before a write (see the task-number rules in the procedure). Use `synatra-directory` in the same workspace when an assignee, reporter, or reviewer is supplied as a name or email.
3. Read the current task before changing it. Resolve linked project, phase, sprint, pipeline, stage, contact, company, deal, lead, parent task, and dependency IDs rather than guessing.
4. Show the workspace and exact proposed payload. Obtain explicit user approval before adding `--confirm yes`, regardless of the server's risk classification.
5. Execute on the verified connection, preserve any approval challenge, then re-read the task and verify the requested fields.

## Finding a task's workspace

A task read in the wrong workspace answers `404 NOT_FOUND`, exactly like a missing task, so a single read cannot tell you where a task lives.

- **A Synatra link** (`https://app.synatra.com/workspace/<id>/tasks/<id>`) names its workspace. CLI: `"$SYNATRA_CLI" request --operation tasks.get --env "$SYNATRA_WORKSPACE" --target-url '<link>' --json`. MCP: use the link's workspace id as `workspaceId`.
- **A number or id only** (`SD-274`, `#43`). CLI: `"$SYNATRA_CLI" workflow task-locate --env "$SYNATRA_WORKSPACE" --ref 'SD-274' --json`, which tries the reference in every workspace the credential reaches. MCP: call `synatra_workspaces_list`, then `tasks_get` with the same reference in each workspace, and classify the results the same way: a workspace is a miss only when it answered `404 NOT_FOUND`.

Act on the outcome:

| Outcome | Meaning | Do |
|---|---|---|
| `resolved` | one workspace has it; every other answered `NOT_FOUND` | Use that workspace. Report its name and the task's current number. |
| `ambiguous` | several workspaces have it, or one has several matches | List the candidates and ask the user which they mean. |
| `incomplete` | at least one workspace failed for another reason | Name the failed workspaces. Do not report a unique match or "not found"; retry, or ask for the workspace. |
| `not_visible` | every workspace answered `NOT_FOUND` | Report that the task is not visible to this credential in the named workspaces. It may exist where this credential cannot see it. |

For a workflow spanning Tasks and another owning skill, use the same verified workspace for every step. Present the complete ordered plan, payloads, relationships, and expected results before requesting approval. Execute each operation through its owning skill, stop on an approval challenge, validation failure, ambiguous identity, or partial result, and re-read every affected entity before reporting completion.

## CLI pattern

Use `"$SYNATRA_CLI" request --operation <operation-key> --env "$SYNATRA_WORKSPACE" --input '<json>' --json`. Path parameters stay at the top level. Add `--confirm yes` only after approval for a write.

```bash
"$SYNATRA_CLI" request --operation tasks.list --env "$SYNATRA_WORKSPACE" --input '{"isClosed":false,"limit":20}' --json
"$SYNATRA_CLI" request --operation tasks.get --env "$SYNATRA_WORKSPACE" --input '{"taskId":"43"}' --json
"$SYNATRA_CLI" request --operation tasks.create --env "$SYNATRA_WORKSPACE" --input '{"title":"Review quarterly report","priority":"high"}' --confirm yes --json
"$SYNATRA_CLI" request --operation tasks.update --env "$SYNATRA_WORKSPACE" --input '{"taskId":"TASK-UUID","priority":"medium"}' --confirm yes --json
```

For task comments, hand the canonical task UUID to `synatra-entity-comments` in the same workspace. For projects or phases, use `synatra-projects`. For attachments, create or resolve the task first and then use `synatra-attachments`.

Verify a contact assignment with `tasks.get` and request `externalAssigneeContactId` when selecting fields. List and subtask pages may leave this field null to keep contact reads bounded; null is not proof that a task is unassigned. For ordering, request `projectOrder`, `parentTaskId` and `phaseId` and compare the affected tasks after the move. `beforeTaskId` is the previous neighbour, and `afterTaskId` is the next neighbour.

When composing a task with project structure:

- confirm the required task and project operations are available on this connection;
- create or resolve the task first, then pass its canonical ID to the project operation;
- let `synatra-projects` own phase membership and closing-milestone relationships;
- verify both the task and project after all writes complete;
- never put credentials, customer secrets, or production data into task bodies or workflow evidence.

If the generated operation reference does not expose a required field or operation, report the capability gap. Do not fall back to raw `curl` or infer an undocumented endpoint.

## Change history

To answer who changed a field on a task and when, use `change_history.record.list` with `objectType: "task"` and the record's id as `entityId` (MCP `change_history_record_list`). The `synatra-capabilities` skill describes the filters and paging.
