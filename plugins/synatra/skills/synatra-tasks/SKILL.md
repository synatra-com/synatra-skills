---
name: synatra-tasks
description: "Read and manage Synatra tasks, subtasks, milestones, assignments, status, dates, dependencies, labels, and linked CRM records through synatra-cli. Use for task queries and writes, including multi-step work that combines task changes with project phases or other Synatra entities. Compose with synatra-projects for projects or phases and synatra-entity-comments for task comment threads."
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

For writes and resumed tasks, follow `synatra-task-state.md` beside the resolved shared preflight. Reuse explicit authorization already given for the same concrete action; pass `--confirm yes` only when that action is authorized. A credential grant alone is not write authorization.


Run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-tasks --json` before treating operation support, permissions, ownership, approval policy, or transport maturity as factual. Read [references/operations.generated.md](references/operations.generated.md) for exact operation keys and request shapes. Do not maintain a parallel endpoint or permission inventory here.

## Workflow

1. Identify the intended workspace, confirm it in the authoritative discovery response, then set `SYNATRA_WORKSPACE` to the selected local routing alias. Never rely on a default workspace or an unverified cached alias.
2. Resolve a display task number to the canonical task UUID before a write. Use `synatra-directory` in the same workspace when an assignee, reporter, or reviewer is supplied as a name or email.

   Task numbers are labels, not identities. A task in a project is numbered with the project key (`WEB-12`), and a milestone in a project has its own sequence (`WEB-M3`); a task or milestone with no project is numbered from the workspace series as bare digits — the API returns `43`, and people see it as `#43`, so write `#43` when you report it. Tasks numbered before September 2026 may still carry `TASK-0042`; those keep that number. Moving a task to another project, turning a project task into a milestone or back, or renaming a project's key, gives it a new number — so never assume a number's shape, and never carry a number across a move as if it were stable. As a ref, the API accepts `43`, `#43`, a project number, or a legacy `TASK-0042`, matched exactly (`043` is not `43`). Old numbers still resolve: `tasks.get` accepts a former number (`TASK-0475`, `WEB-5`) and returns the task under its current number, so report the current number back to the user.

3. Read the current task before changing it. Resolve linked project, phase, sprint, pipeline, stage, contact, company, deal, lead, parent task, and dependency IDs rather than guessing.
4. Show the workspace and exact proposed payload. Obtain explicit user approval before adding `--confirm yes`, regardless of the server's risk classification.
5. Execute through the canonical CLI, preserve any approval challenge, then re-read the task and verify the requested fields.

For a workflow spanning Tasks and another owning skill, use the same verified workspace for every step. Present the complete ordered plan, payloads, relationships, and expected results before requesting approval. Execute each operation through its owning skill, stop on an approval challenge, validation failure, ambiguous identity, or partial result, and re-read every affected entity before reporting completion.

## CLI pattern

Use `"$SYNATRA_CLI" request --operation <operation-key> --env "$SYNATRA_WORKSPACE" --input '<json>' --json`. Path parameters stay at the top level. Add `--confirm yes` only after approval for a write.

```bash
"$SYNATRA_CLI" request --operation tasks.list --env "$SYNATRA_WORKSPACE" --input '{"isClosed":false,"limit":20}' --json
"$SYNATRA_CLI" request --operation tasks.get --env "$SYNATRA_WORKSPACE" --input '{"taskId":"43"}' --json
"$SYNATRA_CLI" request --operation tasks.create --env "$SYNATRA_WORKSPACE" --input '{"title":"Review quarterly report","priority":"high"}' --confirm yes --json
"$SYNATRA_CLI" request --operation tasks.update --env "$SYNATRA_WORKSPACE" --input '{"taskId":"TASK-UUID","priority":"medium"}' --confirm yes --json
```

Use `taskType: "milestone"` only when the user intends a milestone. Let `synatra-projects` own project phases and a phase's closing-milestone relationship. Do not treat a phase, task lifecycle stage, and sprint as interchangeable.

To attach or move an existing task under another task, use `tasks.update` with the parent's canonical UUID as `parentTaskId`. Set `parentTaskId: null` to make it top-level; omit the field to keep its parent. A child inherits its parent's project and phase, so do not supply `projectId` or `phaseId` with a non-null parent. Detaching keeps the current project and phase unless you explicitly change them. A move that changes project or phase is refused while the task has active children; moving within the same project and phase keeps its subtree intact. Milestones cannot be parents or subtasks.

Task details are a rich body. `description` is only its plain-text summary: screenshots, links and formatting are not in it, and an image-only body reads as `null`. To read or report what a task says, call `tasks.get` with `include: "body"` and use `body.markdown`. Uploaded images appear there as `![alt](asset://<assetId>)` and in `body.images`. Get one with `tasks.body.images.download_url.get` (`taskId` plus `assetId`), then download and view it before you describe it. Never report that a task has no screenshot or attachment from `description` or `attachments` alone. `attachments` lists only the separate Attachments panel.

Setting `description` in `tasks.update` replaces the whole body. To edit details, read `body.markdown`, change it, and send the full markdown back as `description`, keeping every `![alt](asset://<assetId>)` line that should stay. Never write back a `description` you read from the plain-text field. The server refuses any update that would drop an image, or that would replace details holding @mentions, checklists, embedded files or comment threads, with `409` and `failureCode: TASK_BODY_REWRITE_WOULD_LOSE_CONTENT`. When that happens, do not retry with less content. Tell the user which parts would be lost and that those details must be edited in Synatra.

For task comments, hand the canonical task UUID to `synatra-entity-comments` in the same workspace. For projects or phases, use `synatra-projects`. For attachments, create or resolve the task first and then use `synatra-attachments`.

Use `tasks.order.move` to place a task relative to `beforeTaskId` / `afterTaskId` UUID anchors. Send its current `projectId`, `phaseId` and `parentTaskId` (null for top-level); `placementMode: "rank"` stays within that scope. Use `placementMode: "visible"` with `targetPhaseId` or `targetParentTaskId` to move across phases or parents in the same project. Canonical closing milestones stay last. Re-read placement after a conflict; do not retry stale anchors blindly. Supply `clientOperationId` for idempotent retries.

Set `externalAssigneeContactId` on create (single or bulk) or update to assign a task to a visible current contact of the project company. The project must allow contact assignees. On create, omit `ownerId` or pass null; on update, a contact assignment clears the member owner. Set the contact assignee to null to clear it, or supply a member `ownerId` to switch back. `contactId` is a separate CRM link, not an assignee. Reads return `externalAssigneeContactId` only when that contact is visible; null can also mean unavailable.

Use `tasks.reopen` to clear completion through the same lifecycle rules as the app. It moves a completed task to an open stage in its current pipeline when one exists, preserves the pipeline, and succeeds for an already-open task. Re-read `isClosed`, `completedAt` and `lifecycleStageId` after the write.

Verify a contact assignment with `tasks.get` and request `externalAssigneeContactId` when selecting fields. List and subtask pages may leave this field null to keep contact reads bounded; null is not proof that a task is unassigned. For ordering, request `projectOrder`, `parentTaskId` and `phaseId` and compare the affected tasks after the move. `beforeTaskId` is the previous neighbour, and `afterTaskId` is the next neighbour.

When composing a task with project structure:

- confirm the required task and project operations are CLI-live;
- create or resolve the task first, then pass its canonical ID to the project operation;
- let `synatra-projects` own phase membership and closing-milestone relationships;
- verify both the task and project after all writes complete;
- never put credentials, customer secrets, or production data into task bodies or workflow evidence.

If the generated operation reference does not expose a required field or operation, report the capability gap. Do not fall back to raw `curl` or infer an undocumented endpoint.
