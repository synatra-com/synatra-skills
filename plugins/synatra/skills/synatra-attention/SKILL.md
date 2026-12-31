---
name: synatra-attention
description: "Read and manage the Synatra Attention Hub across channels, plus daily plans and Weekly LION reports on the Team page. Use when a user asks what is on them, what needs checking, what is owed, what was handled, or wants to pin, unpin, or snooze an item; or wants to read, draft, submit or reopen their daily plan or Weekly LION. Use synatra-email for mailbox triage."
metadata:
  {
    "openclaw":
      {
        "emoji": "🎯",
        "requires": { "bins": ["jq"] },
        "install":
          [
            {
              "id": "brew-jq",
              "kind": "brew",
              "formula": "jq",
              "bins": ["jq"],
              "label": "Install jq (brew)",
            },
          ],
      },
  }
---

# Synatra Attention Hub

## Canonical capabilities

<!-- synatra-capability-source -->
Follow the shared preflight once per task (`../shared/synatra-preflight.md` or installed `../.shared/synatra-preflight.md`, relative to the real skill directory). Prefer connected MCP. Use the live tool schema (compact: `synatra_search`) and skip CLI setup and discovery.

For writes and resumed tasks, follow `synatra-task-state.md` beside the resolved shared preflight. Reuse explicit authorization already given for the same concrete action; pass `--confirm yes` only when that action is authorized. A credential grant alone is not write authorization.

For CLI access, run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-attention --json` once during preflight.

Read [references/operations.generated.md](references/operations.generated.md) for CLI operations and request shapes.

## Intent routing

Choose the right Attention surface for the question:

| Need | Surface |
| --- | --- |
| Triage actionable incoming messages across email, Teams, personal WhatsApp, open loops and Synatra decisions; inspect sweep coverage or act on a board card | **Chief of Staff** (`chief_of_staff_board_get` on personal MCP, or `chief_of_staff.items.list` / `chief_of_staff.items.get` / `chief_of_staff.profile.get` per workspace) |
| Cross-channel obligations, commitments, approvals, or morning plan across workspace lists | **Attention Hub** (`attention.briefing.get`, `attention.on_me.list`, `attention.check.list`, `attention.owed.list`, `attention.done.list`, `attention.handled.list`) |
| Daily email digest and mail-category bundles | **Briefing** (`synatra-briefing`: `briefing.*`) |
| Full mailbox search, Reply/Do, Defer, Delegate, Done, or Delete | **Email** (`synatra-email`) |

- Use the composed lists for what is on the caller, what they need to check, what is owed to them, what was done on a local day, and what Aria handled. Keep each list's `unavailableSources` visible when reporting its results.
- For a morning plan or a daily review, read `attention.briefing.get` once for each workspace. It returns every open row of the three lists, the most important first, and it cuts nothing. It needs no arguments: with no `timeZone` it uses the person's own time zone, then the workspace's, and the response names the day and the time zone that it used. The delivered briefing prints a short selection; `inBriefing` says which rows it prints, so check the rows with `inBriefing: false` before you say that nothing else matters. `reasons` gives the facts behind the rank (`overdue`, `due_today`, `direct_request`, `promise`, `decision`, `check_failed`, `contact`, `waiting_long`). `personKind: "contact"` means a person in the CRM, which is not proof that they are a client. `personKind: "colleague"` means a party inside the workspace: a member, a team or an Aria coworker. A section with `available: false` was not read: report it as unread, never as empty.
- For pin, unpin, or snooze changes, use the matching live Attention operation after reading the current state and obtaining approval.
- For mailbox-wide triage, Reply/Do, Defer, Delegate, Done, or Delete, use `synatra-email`. Attention is the cross-channel list surface.
- For Chief of Staff board reads, sweep coverage and board actions, see "Chief of Staff" below.
- For the daily plan (Team page, Daily tab), use the `daily_plans.*` operations. See "Daily plans" below.
- For the Weekly LION report (Team Hub, Weekly LION tab), use the `weekly_lions.*` operations. See "Weekly LIONs" below.

## Chief of Staff

The Chief of Staff board collects actionable items from every workspace switched on in Attention sources (email inboxes, Teams chats, personal WhatsApp chats, open loops and Synatra decisions) and records per-channel sweep coverage (`read`, `truncated`, `unavailable`, `not_connected`, `off`).

- **All workspaces in one call:** On a personal MCP connection, call `chief_of_staff_board_get` (fans out over every granted Synatra workspace with each workspace's own scoped token and merges `items`, `matters`, `counts`, `preparingCount`, per-workspace `coverage`, and `workspaceErrors`).
<!-- mcp:omit -->
```bash
"$SYNATRA_CLI" chief-of-staff board --all-workspaces --json
```
<!-- /mcp:omit -->
- **Single workspace:** Call `chief_of_staff.items.list` (filters: `stage`, `sourceKind`, `includeDone`, `includeDeferred`, `unacknowledgedOnly`, `updatedSince`, `cursor`, `limit`), `chief_of_staff.items.get` (`itemId`), or `chief_of_staff.profile.get`.
- **Report coverage honestly:** Always inspect `coverage.channels.*` (and `workspaceErrors` on multi-workspace reads). If any channel is `truncated` or `unavailable`, tell the user that channel is incomplete instead of reporting the board as clear. If `preparingCount > 0`, note that older sweep cards are still being analysed in the background.
- **Model-dropped and settled items:** Pass `includeDone: true` to see closed cards, including direct human messages settled by the triage model (`dropReason` explains why).
- **Board writes require approval:** `chief_of_staff.items.act` and `chief_of_staff.profile.update` require explicit user instruction; pass `expectedRevision` (and `expectedContentHash` for `approve`). Sending replies stays in the interactive Synatra app.
- **Work that the person did already:** on a `ready` card that proposes a task (`readyPayload.proposalAction` is `create_task`), use `actionKind: already_done`. No task is made and the card closes with the outcome `already_done`. If somebody still waits for an answer, the card goes to `needs_decision` with the suggested reply. A `note` that only says that the work is done, such as "I have done this already", has the same result with `request_change`, `look_into_it`, `find_out_more` and `note` when nobody waits for an answer.

## Required workflow

1. Select the exact workspace and inspect live capabilities.
2. Read the relevant Attention list for orientation, unless the user already supplied a narrow filter.
3. Present the smallest distinguishing set and ask the user to choose before a write.
4. Before a mutation, show the item title and `threadId`, current state, exact new state, and workspace. For snooze, include the absolute wake time in the user's timezone.
5. Execute the canonical operation only after explicit approval, then re-read the relevant list to verify the resulting state.
6. Lead with the user's answer or verified outcome. Keep operation keys and raw payloads out of the response unless they help diagnose a problem or the user asks for them.

## Interpreting priority

Treat the returned bucket, score, score version, reason codes, and score breakdown as live server output. Do not hard-code a factor count, point values, or bucket thresholds: the model can evolve. Explain priority using the largest relevant returned drivers, deadlines, response need, pinned state, and business context. Never infer that a high score authorises an action.

When presenting a queue, prefer a short ranked list containing:

- what the item is;
- why it matters now;
- any response or deadline signal;
- the next reasonable action.

Use tenant-aware or user-aware date, time, number, and currency formatting.

## Canonical execution

Use `"$SYNATRA_CLI" request --operation <operation-key> --env "$SYNATRA_WORKSPACE" --input '<json>' --json`. Take the exact input shape from the generated reference.

Examples for mutations:

```bash
"$SYNATRA_CLI" request --operation attention.pin --env "$SYNATRA_WORKSPACE" --input '{"threadId":"THREAD-ID"}' --confirm yes --json
```

## Daily plans

A daily plan is one person's plan for one date: today's items (with linked task ids and ticks), tomorrow's items, a help request, a reflection rating, stated minutes and metrics. These operations need the person's own personal credential; a scoped assistant credential is refused.

- Read one day with `daily_plans.get` (`date`, optional `userId`). Read a range of up to 14 days with `daily_plans.list` (`fromDate`, `toDate`, optional `userId`), for example to compare this morning's plan with the evening.
- `access` says whose plan it is. `own` plans can be changed. `managed` plans belong to someone the caller line-manages or deputises for: they are read only, and their content shows only once submitted. A not-found answer can mean "no plan" or "not yours to read"; do not tell the user which.
- Change the caller's own draft with `daily_plans.update`. Send only the fields that change; `null` clears a field. Give each tomorrow item a stable `id` and keep the ids of existing items, so ticks and carry-over follow them. Link a task with its `taskId`.
- `daily_plans.submit` notifies the person's manager and delegate, and freezes today's items. Submit only when the user explicitly asks to. Draft updates do not need that extra step.
- A submitted plan must be reopened with `daily_plans.reopen` before an update. A reviewed plan cannot be reopened.
- Never write to another person's plan. Review comments and marking help as handled stay in the Synatra app.

### Morning and evening checks

Plans follow the person's working days: their roster, work calendar and working-day preference decide whether a plan is due (`isExpected`). Never treat a weekend, holiday or other non-working day as a missed plan, and never count calendar days.

- Morning: list the last 14 days up to yesterday with `daily_plans.list`. The most recent day with `isExpected: true` is the previous working day (on a Monday this is usually Friday). If its status is `missing` or `draft`, tell the user before planning today, name the date, and offer to finish it. Do not submit it for them unless they ask: a submit notifies their manager and freezes the plan. A `submitted`, `reviewed` or `exempt` day needs nothing.
- Then plan today with `daily_plans.get` for today. If `isExpected` is false, no plan is due today: say so, and do not create one unless the user asks.
- Evening: read today with `daily_plans.get` only if `isExpected` is true. Compare today's items and ticks with what happened, update the draft, and ask before submitting.

```bash
"$SYNATRA_CLI" request --operation daily_plans.get --env "$SYNATRA_WORKSPACE" --input '{"date":"2026-11-04"}' --json
"$SYNATRA_CLI" request --operation daily_plans.update --env "$SYNATRA_WORKSPACE" --input '{"date":"2026-11-04","tomorrowItems":[{"id":"call-acme","text":"Call Acme about renewal"}]}' --confirm yes --json
```

## Weekly LIONs

A Weekly LION (Last week, Issues, Opportunities, Next week) is one person's weekly check-in keyed by its ISO-week Monday (`weekStartDate`, `YYYY-MM-DD`; any `YYYY-MM-DD` date or `YYYY-Www` ISO week resolves to that Monday). These operations require the person's own personal credential; scoped assistants, service accounts and legacy keys are refused.

- Read one week with `weekly_lions.get` (`weekStartDate`, optional `userId`). Read a range of up to 14 weeks with `weekly_lions.list` (`fromWeekStartDate`, `toWeekStartDate`, optional `userId`), oldest first.
- `access` says whose report it is. `own` reports can be changed and also return `isExpected`, active LION `settings`, live `weekContext` (daily reflection ratings, tracked vs expected minutes, `timeLoggedPercent`), and `previousPlan` (the previous submitted/reviewed LION's `nextWeekItems` for carry-over checks). `managed` reports belong to someone the caller line-manages or deputises for: they are read only, and their content shows only once submitted (`draft` and `exempt` return `report: null`). A not-found answer can mean "no report" or "not yours to read"; do not tell the user which.
- Update the caller's own draft with `weekly_lions.update`. Send only the fields that change; `null` clears a field. Write the structured item arrays (`lastWeekItems`, `issuesItems`, `opportunitiesItems`, `nextWeekItems`), keeping existing item `id`s stable when editing (omit `id` on new items to let the server mint one), plus `optionalComments`, `nextWeekOfficeDays` (dates in the following week), and `previousPlanItems` (ticking, moving to next week, or dropping items from `previousPlan`). Link a task with `taskId`.
- `weekly_lions.submit` freezes the week's daily-plan context, records the weekly time baseline, and notifies the person's line manager and delegate. Submit only when the user explicitly asks to. Draft updates do not need that extra step.
- A submitted LION must be reopened with `weekly_lions.reopen` before editing. A reviewed or exempt LION cannot be reopened.
- Never write to another person's LION. Reviews and review comments stay in the Synatra app.

```bash
"$SYNATRA_CLI" request --operation weekly_lions.get --env "$SYNATRA_WORKSPACE" --input '{"weekStartDate":"2026-11-02"}' --json
"$SYNATRA_CLI" request --operation weekly_lions.update --env "$SYNATRA_WORKSPACE" --input '{"weekStartDate":"2026-11-02","lastWeekItems":[{"id":"lw-1","text":"Shipped Q4 onboarding flow"}],"nextWeekItems":[{"id":"nw-1","text":"Finalise renewal proposals"}]}' --confirm yes --json
```

## Mutation consequences

For personal source-notification noise, inspect `notifications.preferences.get`
for the exact canonical event kind, then use `notifications.email.set` only
within the user's approved scope. Pass the returned revision as
`expectedRevision`; after a conflict, read again. This changes that person's
Email choice across **all workspaces**. Explain that scope before changing it.
Bell/push/WhatsApp and master switches are preserved. Report `configuredEmail`
separately from `effective.email`: a disabled Email master still blocks an opt-in.
The effective push result includes current quiet hours and is not a delivery
receipt. Mandatory and unsupported kinds are refused. A wholly muted event or
uninitialised preferences require **Settings → Profile → Notifications → General**
in the app. Do not claim operation availability until live capability discovery
confirms it. Prefer per-event Email off with Bell retained; help, assignment and
lead events need explicit exception decisions, never sender-wide suppression.

- Pin/unpin changes persistent visibility preference for the item.
- Snooze hides or defers the item until the supplied time; do not translate a relative time without confirming timezone when it is ambiguous.
- A successful write response is not final verification. Re-read and report the observed state; if verification differs, report the mismatch rather than claiming success.

If an operation is unavailable, permission-gated, or returns `ok: false`, state what could not be completed and preserve any approval challenge or actionable server reason.
