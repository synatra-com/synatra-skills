---
name: synatra-tasks
description: "Read and manage Synatra tasks, subtasks, milestones, assignments, status, dates, dependencies, labels, and linked CRM records through synatra-cli. Use for ordinary task queries and task writes. Use synatra-projects for projects or phases, synatra-entity-comments for task comment threads, and synatra-task-write only when a workflow must compose task changes with project structure."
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
At the beginning of every task, canonicalize this skill directory with `pwd -P`, resolve the first existing preflight file from `../shared/synatra-preflight.md` (repository layout) or `../.shared/synatra-preflight.md` (installed plugin layout), and follow it completely before using local workspace state or making an API request. The preflight resolves and exports `SYNATRA_CLI`.

Before any write or delete, show the exact workspace and payload, obtain explicit user approval, and only then add `--confirm yes`. A credential grant or server approval policy never substitutes for that approval.


Run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-tasks --json` before treating operation support, permissions, ownership, approval policy, or transport maturity as factual. Read [references/operations.generated.md](references/operations.generated.md) for exact operation keys and request shapes. Do not maintain a parallel endpoint or permission inventory here.

## Workflow

1. Identify the intended workspace, confirm it in the authoritative discovery response, then set `SYNATRA_WORKSPACE` to the selected local routing alias. Never rely on a default workspace or an unverified cached alias.
2. Resolve a display task number to the canonical task UUID before a write. Use `synatra-directory` in the same workspace when an assignee, reporter, or reviewer is supplied as a name or email.
3. Read the current task before changing it. Resolve linked project, phase, sprint, pipeline, stage, contact, company, deal, lead, parent task, and dependency IDs rather than guessing.
4. Show the workspace and exact proposed payload. Obtain explicit user approval before adding `--confirm yes`, regardless of the server's risk classification.
5. Execute through the canonical CLI, preserve any approval challenge, then re-read the task and verify the requested fields.

## CLI pattern

Use `"$SYNATRA_CLI" request --operation <operation-key> --env "$SYNATRA_WORKSPACE" --input '<json>' --json`. Path parameters stay at the top level. Add `--confirm yes` only after approval for a write.

```bash
"$SYNATRA_CLI" request --operation tasks.list --env "$SYNATRA_WORKSPACE" --input '{"isClosed":false,"limit":20}' --json
"$SYNATRA_CLI" request --operation tasks.get --env "$SYNATRA_WORKSPACE" --input '{"taskId":"TASK-ID-OR-UUID"}' --json
"$SYNATRA_CLI" request --operation tasks.create --env "$SYNATRA_WORKSPACE" --input '{"title":"Review quarterly report","priority":"high"}' --confirm yes --json
"$SYNATRA_CLI" request --operation tasks.update --env "$SYNATRA_WORKSPACE" --input '{"taskId":"TASK-UUID","priority":"medium"}' --confirm yes --json
```

Use `taskType: "milestone"` only when the user intends a milestone. Let `synatra-projects` own project phases and a phase's closing-milestone relationship. Do not treat a phase, task lifecycle stage, and sprint as interchangeable.

For task comments, hand the canonical task UUID to `synatra-entity-comments` in the same workspace. For projects or phases, use `synatra-projects`. For attachments, create or resolve the task first and then use `synatra-attachments`.

If the generated operation reference does not expose a required field or operation, report the capability gap. Do not fall back to raw `curl` or infer an undocumented endpoint.
