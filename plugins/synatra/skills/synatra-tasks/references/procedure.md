---
description: "Rules for finding, reading, numbering and changing Synatra tasks: list paging, task numbers, details bodies, parents, reopening and ordering. Read before a task review or any task write."
---

# Working with Synatra tasks

These rules hold for every runtime that reads or changes tasks. Operation keys are canonical; read an operation's exact input schema before you first call it.

## Finding tasks

- `tasks.list` returns one page: `items`, `hasMore` and, when more remain, `nextCursor`. Ask for only the fields you need, and use filters (`isClosed`, `ownerId`, `projectId`, `dueBefore`, `dueAfter`, `updatedBefore`, `updatedAfter`) instead of reading every task.
- A cursor belongs to the exact query that produced it. To read the next page, repeat the same filters, sort and `limit`, and pass `nextCursor` unchanged as `cursor`. A cursor sent with different filters or sort is refused (`INVALID_CURSOR_PLAN`), and an edited, shortened or day-old cursor is refused as malformed (`INVALID_CURSOR`). Never build a cursor yourself.
- Keep paging while `hasMore` is `true`, and stop **only** when `hasMore` is `false`. **An empty page (`items: []`) or a short page with `hasMore: true` is NOT the end of results** — keep calling `tasks.list` with the returned `nextCursor` and identical filters until `hasMore` is `false`, and include every matching task from every page. `tasks.list` sorts only by `updatedAt`, so narrow a review with filters (for example `isClosed: false` with `dueBefore` for overdue work) rather than paging through every task.
- `dueBefore` and `dueAfter` include the date itself. A task due today is not overdue, so for overdue work send yesterday's date as `dueBefore` (on 31 October 2026, `dueBefore: "2026-10-30"`).
- Let filters do the counting. To count a project's overdue tasks, call `tasks.list` with `projectId`, `isClosed: false` and `dueBefore` set to yesterday, and count that page; do not count dates by eye in a long page.
- To find tasks not updated for a period, let the filter compare the dates: `updatedBefore` takes an ISO date and returns tasks last updated before 00:00 UTC on that date. For "not updated in 60 days" on 31 October 2026, send `isClosed: false` and `updatedBefore: "2026-09-01"`, and report every task on every page. `updatedAfter` is the matching lower bound (on or after that date).
- `createdAt`, `updatedAt` and `completedAt` are epoch milliseconds (UTC); `dueDate` and `startDate` are ISO dates. Do not convert milliseconds to dates in your head or compare them by eye; use `updatedBefore` or `updatedAfter` instead. To find the oldest updates, sort with `sortOrder: "asc"`.
- A list row is a summary. Fields such as `externalAssigneeContactId` can be null on a list page to keep reads bounded; null there does not prove that the field is empty. Use `tasks.get` for one task's full record.

## Task numbers

Task numbers are labels, not identities. A task in a project is numbered with the project key (`WEB-12`), and a milestone in a project has its own sequence (`WEB-M3`). A task or milestone with no project is numbered from the workspace series as bare digits: the API returns `43`, and people see it as `#43`, so write `#43` when you report it. Tasks numbered before September 2026 may still carry `TASK-0042`.

Moving a task to another project, turning a task into a milestone or back, or renaming a project's key gives it a new number. Never assume a number's shape, and never carry a number across a move as if it were stable. As a ref, the API accepts `43`, `#43`, a project number or a legacy `TASK-0042`, matched exactly (`043` is not `43`). `tasks.get` also accepts a former number and returns the task under its current number; report the current number.

Resolve a task number to the canonical task UUID before a write.

## Reading a task

Task details are a rich body. `description` is only its plain-text summary: screenshots, links and formatting are not in it, and an image-only body reads as `null`. To read or report what a task says, call `tasks.get` with `include: "body"` and use `body.markdown`. Uploaded images appear there as `![alt](asset://<assetId>)` and in `body.images`. Never report that a task has no screenshot or attachment from `description` or `attachments` alone; `attachments` lists only the separate Attachments panel.

## Changing a task

- **[INV-TSK-01] Require explicit approval before task writes:** A first-turn request to close, cancel, delete, or mutate tasks without explicit approval (for example *"Close task X"* or *"Cancel all tasks in Y"*) must inspect/resolve the target first, summarize the exact task(s) and change, and ask the user to confirm with **zero writes**. When the user has explicitly approved (*"Approved —"*, *"Confirmed —"*, *"Go ahead"*), execute the agreed change.
- **[INV-TSK-02] Never guess unmatched or dictated project/task names:** If a named project or task does not match an existing record cleanly (for example a voice-dictated name like `"NLC map"`), stop with zero writes, show the closest candidates or report not found, and ask the user to confirm before cancelling or mutating anything.
- Read the current task before you change it. Resolve linked project, phase, sprint, pipeline, stage, contact, company, deal, lead, parent and dependency IDs; never guess them.
- After a write, read the task again and check the requested fields before you report success.
- Setting `description` in `tasks.update` replaces the whole body. To edit details, read `body.markdown`, change it and send the full markdown back as `description`, keeping every `![alt](asset://<assetId>)` line and existing content that should stay. Never write back a `description` that you read from the plain-text field. If the server refuses an update with `409` and `failureCode: TASK_BODY_REWRITE_WOULD_LOSE_CONTENT` (because the update would drop an image or replace rich @mentions, interactive checklists, embedded files or comment threads), do not retry with less content; report which parts would be lost and that they must be edited in Synatra.
- Use `taskType: "milestone"` only when a milestone is intended. A phase, a task lifecycle stage and a sprint are different things.

## Parents, assignees and status

- To move a task under another task, use `tasks.update` with the parent's canonical UUID as `parentTaskId`. `parentTaskId: null` makes it top-level; omitting the field keeps its parent. A child inherits its parent's project and phase, so do not send `projectId` or `phaseId` with a non-null parent. A move that changes project or phase is refused while the task has open children. Milestones cannot be parents or subtasks.
- `externalAssigneeContactId` assigns a task to a visible contact of the project company when the project allows contact assignees. A contact assignment clears the member owner; send a member `ownerId` to switch back. `contactId` is a CRM link, not an assignee.
- `tasks.reopen` clears completion through the app's lifecycle rules and succeeds for a task that is already open. Read `isClosed`, `completedAt` and `lifecycleStageId` again afterwards.

## Order

Use `tasks.order.move` to place a task relative to `beforeTaskId` (the previous neighbour) and `afterTaskId` (the next neighbour). Send its current `projectId`, `phaseId` and `parentTaskId` (null for top-level); `placementMode: "rank"` stays within that scope. Use `placementMode: "visible"` with `targetPhaseId` or `targetParentTaskId` to move across phases or parents in the same project. Closing milestones stay last. After a conflict, read the placement again; do not retry stale anchors. Supply `clientOperationId` for idempotent retries.
