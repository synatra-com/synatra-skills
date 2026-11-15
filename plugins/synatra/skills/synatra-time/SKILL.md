---
name: synatra-time
description: "Draft and file the caller's own Synatra timesheet, and read or change their own time entries, through synatra-cli. Use when a user asks to fill in, log, or check their time for a day or week, log a meeting as time, fix or delete an entry, confirm desktop-tracked time, start/stop a timer, or see time logged on a project. Writes only the credential user's OWN time; it never edits a colleague's time, shows a project's team time only to callers with team-wide time visibility, and never shows rates or costs."
---

# Synatra Time (timesheets)

## Canonical capabilities

<!-- synatra-capability-source -->

At the beginning of every task, canonicalize this skill directory with `pwd -P`, resolve the first existing preflight file from `../shared/synatra-preflight.md` (repository layout) or `../.shared/synatra-preflight.md` (installed plugin layout), and follow it completely before using local workspace state or making an API request. The preflight resolves and exports `SYNATRA_CLI`.

Before any write, show the exact workspace and payload, obtain explicit user approval, and only then add `--confirm yes`. A credential grant or server approval policy never substitutes for that approval.

Run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-time --json` before treating operation support, required permissions, ownership, or transport maturity as factual. Do not maintain a separate endpoint inventory in this skill.

Read [references/operations.generated.md](references/operations.generated.md) when selecting an exact operation or constructing a canonical CLI request.

## Scope

- Everything here is the **credential user's own time**. There is no parameter for another person; do not try to log or edit a colleague's time, and say so if asked. The only read that can show colleagues' entries is `time_entries.project.list` with `scope: "team"`, and those rows are read-only (`isOwn: false`).
- Read: `time_entries.list` (a window of at most 62 days), `time_entries.project.list` (time on one project over at most 62 days: your own entries, or the whole team's if the workspace grants you team-wide time visibility — the response `scope` says which), `time_entries.work_calendar.get` (expected working minutes per day), `time_entries.timer.get`, and `time_entries.budget_lines.list` (open budget lines you can log time against; lines that do not track time or are priced per piece are not listed). The list reads page with `limit` and `cursor`: follow `nextCursor` while `hasMore` is true. `time_entries.list` accepts `sortOrder: "desc"` for newest first. On `time_entries.project.list` the first page's `summary` totals the whole window and later pages return `summary: null`; when `summary.complete` is false, say the totals are partial.
- Write: `time_entries.create`, `time_entries.create_from_calendar_event`, `time_entries.update`, `time_entries.delete`, `time_entries.confirm_day`, `time_entries.timer.start`, `time_entries.timer.stop`.
- No rates, costs, or budget money ever appear on this surface. Do not estimate or quote what time is worth. Invoicing, billable write-downs, and budget management are out of scope (budgets live in `synatra-budgets`).

## The timesheet workflow

When asked to fill in a day or a week, gather everything first, draft the WHOLE period, present it ONCE, and only then write.

1. **Expected hours.** Read `time_entries.work_calendar.get` for the period. A day with `minutes: 0` is a day off or a holiday — do not draft time for it unless the user says they worked.
2. **What is already logged.** Read `time_entries.list` for the same period. **Never re-log a day without listing it first.** Anything already there is kept, not duplicated; draft only the gap between what is logged and what the day expects.
3. **Meetings.** Read the user's calendar events for the period with `calendar.events.list` (the `synatra-calendar` skill), following `nextCursor` until it is null — a week is usually more than one page. An event whose id already appears as a `calendarEventId` on an entry is already logged — skip it. Skip cancelled and all-day events; they are not worked time. A meeting is ALWAYS logged from its event, never as a manual entry.
4. **Teams calls.** If the user has Teams connected, list chats with `teams.chats.list` (the `synatra-teams` skill) and read `teams.messages.list` for each chat with activity in the period. A message whose `callEvent.kind` is `ended` is a finished call or meeting: its `sentAt` is the end, `durationSeconds` is the actual length, and `participants` says who joined. Skip ended events with no duration or no participants; they are meetings nobody joined. For a meeting (`callType: "meeting"`), draft the actual duration next to the calendar booking and let the user choose. For an ad hoc call (`callType: "call"`), draft a manual entry. Teams does not record most 1:1 calls in the chat, so ask the user about 1:1 calls rather than assume there were none.
5. **Tasks.** Read the user's tasks for the period with `tasks.list` (the `synatra-tasks` skill) to attribute the remaining hours. Use `time_entries.budget_lines.list` only to pick a budget line; never invent a task, project, or line id.
6. **Draft.** Build one table for the whole period: date, hours, what it was for (task / project / budget line / description), and its source (calendar event or task). Show each day's drafted total — logged plus drafted, with a running timer at its elapsed time — next to its expected hours and flag any day that would go over them. Never draft a day past 24 hours; the server refuses those writes.
7. **Approve once.** Present the full draft and get one explicit approval. Change it as the user asks and re-present; do not write a partial draft.
8. **Write.**
   - For a meeting, always use `time_entries.create_from_calendar_event` with the event's `calendarEventId`. It dedupes by event: logging the same event again returns the existing entry with `created: false` and books nothing.
   - If the user chose a meeting's actual Teams duration, create it from its calendar event first, then set the hours with `time_entries.update`.
   - For everything else use `time_entries.create`. Immediately before any manual create, list that day again and do not create a manual entry that duplicates a calendar-captured meeting (same time, same subject) — the event dedupe cannot see a manual entry.
   - Build each `clientOperationId` **deterministically** from the date, the source, the source id, and a per-session discriminator `n`: `timesheet:<date>:<source>:<id>:<n>`, for example `timesheet:2026-09-28:task:TASK-ID:1` or `timesheet:2026-09-28:note:standup:1`. Never a random value. Use the SAME `n` when retrying or re-running the same approved draft, so the retry replays instead of booking twice. Use a new `n` only for a genuinely separate piece of work on the same day and source (a second session on the same task), after listing the day shows the first one is really there.
9. **Verify.** Re-list the period with `time_entries.list` and report each day's logged total against its expected hours.

## Double-booking guards (server rules — surface them, do not fight them)

- **`clientOperationId` is required on `time_entries.create`**, and receipts never expire. Re-sending the same key with the same body returns the original entry and creates nothing — which is exactly what makes a re-run safe. Re-sending the same key with a **different** body is refused with **409**: the key already names another entry. Do not "fix" a 409 by inventing a new key; re-list the day and decide whether the entry already exists.
- **A deleted entry's key is spent.** Replaying the key of an entry that has since been deleted is refused with **409** (`failureCode: CLIENT_OPERATION_ID_SPENT`). If the user still wants that time logged, confirm it with them and use a new discriminator `n`.
- **A day holds at most 24 hours**, counting every entry on it and a running timer at its elapsed time. `time_entries.create`, `time_entries.create_from_calendar_event`, `time_entries.confirm_day` and `time_entries.timer.start` (when the timer it stops would overfill that timer's day) refuse with **422** and change nothing. `time_entries.update` refuses only an edit that makes an over-full day fuller, so reducing hours on a day already over 24 is allowed. List the day and tell the user; do not split the entry to squeeze it in.
- **A timer stop is never refused.** If `time_entries.timer.stop` answers `exceedsDayCeiling: true`, the day now totals `dayTotalHours` (over 24): tell the user straight away and ask which entry to correct.
- **No blind confirm.** `time_entries.confirm_day` books desktop-tracked blocks only when every one is named with the `reviewedTrackedMinutes` the user actually saw. A block not named, or whose minutes changed since review, stays tracked and comes back in `skipped`. Show the user each tracked block (from `time_entries.list`, `status: "tracked"`, `source: "desktop"`) before confirming.
- **No silent timer replace.** `time_entries.timer.start` requires `expectedRunningEntryId` — the running timer's id from `time_entries.timer.get`, or `null` when none is running. Starting stops and books the running timer, so tell the user first. `time_entries.timer.stop` requires `expectedEntryId`. A **409** means the timer changed since you looked: read it again and ask.
- Only **confirmed manual, calendar and stopped timer** entries accept hours, date, or attribution changes. A running timer must be stopped first; desktop-tracked time is confirmed through `confirm_day`. An entry with `lockedReason` set (invoiced, or finance holds its billable time) accepts only a description edit and cannot be deleted — say so rather than retrying.

## Canonical execution

Use `"$SYNATRA_CLI" request --operation <operation-key> --env "$SYNATRA_WORKSPACE" --input '<json>' --json`. Put path parameters at the top level and take the complete current input contract from the generated reference.

```bash
"$SYNATRA_CLI" request --operation time_entries.work_calendar.get --env "$SYNATRA_WORKSPACE" --input '{"fromDate":"2026-09-21","toDate":"2026-09-25"}' --json
"$SYNATRA_CLI" request --operation time_entries.list --env "$SYNATRA_WORKSPACE" --input '{"fromDate":"2026-09-21","toDate":"2026-09-25"}' --json
"$SYNATRA_CLI" request --operation time_entries.project.list --env "$SYNATRA_WORKSPACE" --input '{"projectId":"PROJECT-ID","fromDate":"2026-09-01","toDate":"2026-09-28"}' --json
"$SYNATRA_CLI" request --operation time_entries.budget_lines.list --env "$SYNATRA_WORKSPACE" --input '{"companyId":"COMPANY-ID"}' --json
"$SYNATRA_CLI" request --operation time_entries.create_from_calendar_event --env "$SYNATRA_WORKSPACE" --input '{"calendarEventId":"EVENT-ID","taskId":"TASK-ID"}' --confirm yes --json
"$SYNATRA_CLI" request --operation time_entries.create --env "$SYNATRA_WORKSPACE" --input '{"clientOperationId":"timesheet:2026-09-22:task:TASK-ID","date":"2026-09-22","hours":2.5,"taskId":"TASK-ID"}' --confirm yes --json
"$SYNATRA_CLI" request --operation time_entries.update --env "$SYNATRA_WORKSPACE" --input '{"entryId":"ENTRY-ID","currentDate":"2026-09-22","hours":3}' --confirm yes --json
"$SYNATRA_CLI" request --operation time_entries.delete --env "$SYNATRA_WORKSPACE" --input '{"entryId":"ENTRY-ID","date":"2026-09-22"}' --confirm yes --json
"$SYNATRA_CLI" request --operation time_entries.confirm_day --env "$SYNATRA_WORKSPACE" --input '{"date":"2026-09-22","entries":[{"entryId":"ENTRY-ID","reviewedTrackedMinutes":95}]}' --confirm yes --json
"$SYNATRA_CLI" request --operation time_entries.timer.get --env "$SYNATRA_WORKSPACE" --input '{}' --json
"$SYNATRA_CLI" request --operation time_entries.timer.start --env "$SYNATRA_WORKSPACE" --input '{"expectedRunningEntryId":null,"taskId":"TASK-ID"}' --confirm yes --json
"$SYNATRA_CLI" request --operation time_entries.timer.stop --env "$SYNATRA_WORKSPACE" --input '{"expectedEntryId":"ENTRY-ID"}' --confirm yes --json
```

## Reporting

Report hours and dates in tenant-aware formatting, never a hard-coded locale. Report IDs as IDs. Per day, give logged hours against expected hours. Say which entries were replayed (same `clientOperationId`), which meetings were already logged (`created: false`), and which tracked blocks were `skipped` and why. Do not claim success from `ok: false`; state any refusal (409, 422) plainly with what the user can do next.
