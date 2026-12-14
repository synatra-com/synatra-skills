---
name: synatra-attention
description: "Read and manage the Synatra Attention Hub across channels, plus daily plans and Weekly LION reports on the Team page. Use when a user asks what to focus on, what is most important now, why an item is prioritised, or wants to pin, unpin, snooze, add, or remove an item from the active sprint; or wants to read, draft, submit or reopen their daily plan or Weekly LION, or read a submitted daily plan or Weekly LION of someone they manage. Use synatra-email instead for mailbox triage and Inbox Intelligence actions."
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

- Use the composed lists for what is on the caller, what they need to check, what is owed to them, what was done on a local day, and what Aria handled. Keep each list's `unavailableSources` visible when reporting its results.
- For a morning plan or a daily review, read `attention.briefing.get` once for each workspace. It returns every open row of the three lists, the most important first, and it cuts nothing. It needs no arguments: with no `timeZone` it uses the person's own time zone, then the workspace's, and the response names the day and the time zone that it used. The delivered briefing prints a short selection; `inBriefing` says which rows it prints, so check the rows with `inBriefing: false` before you say that nothing else matters. `reasons` gives the facts behind the rank (`overdue`, `due_today`, `direct_request`, `promise`, `decision`, `check_failed`, `contact`, `waiting_long`). `personKind: "contact"` means a person in the CRM, which is not proof that they are a client. `personKind: "colleague"` means a party inside the workspace: a member, a team or an Aria coworker. A section with `available: false` was not read: report it as unread, never as empty.
- For a broad request such as “what needs my attention?”, read `attention.summary.get`, then inspect the relevant items with `attention.focus.get`.
- For a filtered queue, use `attention.focus.get` with the user's energy, bucket, channel, status, priority, response, or search constraints.
- For “why is this here?” or “why is this important?”, resolve the canonical `threadId` from focus and use `attention.explain.get`.
- For pin, unpin, snooze, or sprint membership, use the matching live Attention operation after reading the current state and obtaining approval.
- For mailbox-wide triage, Reply/Do, Defer, Delegate, Done, or Delete, use `synatra-email` Inbox Intelligence. Attention is the cross-channel priority queue and focus-state surface.
- For the daily plan (Team page, Daily tab), use the `daily_plans.*` operations. See "Daily plans" below.
- For the Weekly LION report (Team Hub, Weekly LION tab), use the `weekly_lions.*` operations. See "Weekly LIONs" below.

## Required workflow

1. Select the exact workspace and inspect live capabilities.
2. Read summary for orientation, unless the user already supplied a narrow filter or canonical `threadId`.
3. Read focus to resolve the authoritative item and current state. If multiple items match, present the smallest distinguishing set and ask the user to choose before a write.
4. Use explain when the user asks for reasoning or when the score alone does not make the priority understandable.
5. Before a mutation, show the item title and `threadId`, current state, exact new state, and workspace. For snooze, include the absolute wake time in the user's timezone; for sprint changes, name the active sprint when available.
6. Execute the canonical operation only after explicit approval, then re-read focus or explain to verify the resulting state.
7. Lead with the user's answer or verified outcome. Keep operation keys, score versions, and raw payloads out of the response unless they help diagnose a problem or the user asks for them.

## Interpreting priority

Treat the returned bucket, score, score version, reason codes, and score breakdown as live server output. Do not hard-code a factor count, point values, or bucket thresholds: the model can evolve. Explain priority using the largest relevant returned drivers, deadlines, response need, pinned/sprint state, and business context. Never infer that a high score authorises an action.

When presenting a queue, prefer a short ranked list containing:

- what the item is;
- why it matters now;
- any response or deadline signal;
- the next reasonable action.

Use tenant-aware or user-aware date, time, number, and currency formatting.

## Canonical execution

Use `"$SYNATRA_CLI" request --operation <operation-key> --env "$SYNATRA_WORKSPACE" --input '<json>' --json`. Take the exact input shape from the generated reference.

The helper is convenient for read-only summary and focus requests:

```bash
skills/synatra-attention/scripts/synatra-attention.sh --env "$SYNATRA_WORKSPACE" summary
skills/synatra-attention/scripts/synatra-attention.sh --env "$SYNATRA_WORKSPACE" focus --bucket now
skills/synatra-attention/scripts/synatra-attention.sh --env "$SYNATRA_WORKSPACE" focus --channel email --needs-response
```

CLI examples for explain and mutations:

```bash
"$SYNATRA_CLI" request --operation attention.explain.get --env "$SYNATRA_WORKSPACE" --input '{"threadId":"THREAD-ID"}' --json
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
- Sprint add/remove changes active sprint membership and may affect ordering and focus priority.
- A successful write response is not final verification. Re-read and report the observed state; if verification differs, report the mismatch rather than claiming success.

If an operation is unavailable, permission-gated, or returns `ok: false`, state what could not be completed and preserve any approval challenge or actionable server reason.
