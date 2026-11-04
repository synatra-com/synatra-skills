---
name: synatra-budgets
description: "List, read, create, edit, and close Synatra client budgets and their priced service lines, generate a retainer's monthly period, and list budgets near their consumption threshold through synatra-cli. Use when a user wants to find or inspect a budget, set one up for a client or project, add or change a service line, roll a retainer into a new month, close a finished budget, or see which budgets are running out. This skill never invoices from a budget and never writes down, releases, or unlinks billable time."
---

# Synatra Budgets

## Canonical capabilities

<!-- synatra-capability-source -->

At the beginning of every task, canonicalize this skill directory with `pwd -P`, resolve the first existing preflight file from `../shared/synatra-preflight.md` (repository layout) or `../.shared/synatra-preflight.md` (installed plugin layout), and follow it completely before using local workspace state or making an API request. The preflight resolves and exports `SYNATRA_CLI`.

Before any write, show the exact workspace and payload, obtain explicit user approval, and only then add `--confirm yes`. A credential grant or server approval policy never substitutes for that approval.

Run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-budgets --json` before treating operation support, required permissions, ownership, or transport maturity as factual. Do not maintain a separate endpoint inventory in this skill.

Read [references/operations.generated.md](references/operations.generated.md) when selecting an exact operation or constructing a canonical CLI request.

## Scope

- List budgets with `budgets.list`, by `status`, `companyId`, or `projectId`, and page with `cursor`. `projectId` returns every budget on that project (up to 200, `truncated` says when the cap bit) and cannot be combined with `companyId` or `cursor`.
- Read one budget and all its service lines with `budgets.get`.
- Create a budget with `budgets.create`, optionally with its service lines in the same call. Change one with `budgets.update`; close it with `budgets.close`.
- A client budget needs `companyId`. A budget on an **internal** project (the project's `projectType` is `internal`) has no client: omit `companyId` and pass the project's `projectId`. Sending a company with an internal project, or omitting it on a client project, is refused. An internal budget cannot be `kind: "resale"`.
- Add, change, or remove a service line with `budgets.lines.create`, `budgets.lines.update`, and `budgets.lines.delete`.
- Generate a retainer's budget for a month with `budgets.next_period.create`.
- List open budgets at or past a consumption threshold (default 75%) with `budgets.consumption_warnings.list`.
- List the workspace's active service types with `budgets.service_types.list`. A line's optional `serviceTypeKey` must be the `key` of one of them; read the list before setting it and never invent a key. `budgets.lines.update` can also clear a line's type: send `serviceTypeKey: null`.
- List and create resource bookings (people planned onto budget lines) with `resourcing.bookings.list` and `resourcing.bookings.create`, assign a confirmed placeholder booking to a person with `resourcing.bookings.reassign`, and read `resourcing.placeholders.list`, `resourcing.demand.list`, `resourcing.forecast.list` and `resourcing.utilisation.list`; see Bookings below.
- **Not on this surface:** invoicing from budgets, and billable write-downs, releases, or invoice unlinks on time entries. If the user asks for either, say plainly that this skill cannot do it and that it is done in the Synatra app by someone with finance rights. Do not approximate it by editing lines, quantities, or rates.

## Access is the finance boundary

Every budget operation needs the workspace's finance area plus invoice read (for reads) or invoice write (for writes) permission, for the user the credential belongs to; `capabilities list` reports the exact requirement. A refusal means this credential cannot see or change budgets; say that, and do not describe the budget as missing.

## Money is decimal strings

`quantity`, `unitRate`, `usedQuantity`, and the budget totals (`totalBudgeted`, `totalUsed`, `totalInvoiced`) are decimal **strings** exactly as stored — send `"12.5"`, not `12.5`, and never a thousands separator. The server re-prices the budget from its lines; you never set a total. Report every amount in the budget's `currency`, formatted for the tenant.

## Line billing

Each line has a `billing` mode. Set it on `budgets.create` inline lines, `budgets.lines.create` and `budgets.lines.update`:

- `fixed`: the client pays quantity x rate. This is the default when `billing` is omitted on a client budget.
- `used`: time and materials. The client pays for the time booked on the line. Only `hour` and `day` lines can be `used`; a `piece` line is refused.
- `none`: non-billable. The line adds nothing to `totalBudgeted`.

Every line on an internal budget is `none`: omit `billing` there, and `fixed` or `used` is refused. Changing `billing` re-prices the budget. Ask the user which mode they want when it is not clear from the request; do not assume `fixed`.

## Never file the same budget twice

`budgets.create` and `budgets.lines.create` **require** a `clientOperationId` (8–128 characters: letters, digits, `:`, `_`, `-`). Sending the same id with the same body again returns the budget or line the first call created and creates nothing; the same id with a different body is refused with a **409**. Receipts never expire.

Build the id **deterministically** from what the write means, so a re-run of the same task replays instead of duplicating — for example `budget:<companyId>:<yyyy-mm>:<slug-of-name>` for a budget, or `budget-line:<budgetId>:<slug-of-line-name>` for a line. Never use a random id for a write you might retry, and never reuse an id for a different request. On a 409, stop and tell the user a different request already used that id; do not invent a new id to force the write through.

## Server rules to surface, not discover

- A **closed** budget refuses every edit and every line write. Closing is final on this surface; `budgets.close` on a closed budget answers `alreadyClosed: true` and changes nothing.
- A budget holds at most **200 service lines**; `budgets.create` accepts at most 50 inline lines.
- A line with booked time cannot be removed, and its `unit` and `hoursPerDay` cannot change. Set its quantity instead, and say so.
- `budgets.lines.update` and `budgets.lines.delete` answer **404** unless the line belongs to the `budgetId` in the request. Read the budget first and take the line id from it.
- A budget's project can only change while it is a draft that has never been opened. Send `projectId: ""` to clear it.
- `metadata` and `recurrenceParentId` are not writable. Only a `retainer` budget carries a `recurrence` rule.

## Retainer periods

A retainer template (`kind: "retainer"` with a `recurrence` rule, status `open`) generates one budget per calendar month. `budgets.next_period.create` generates the month containing `asOfDate` (today's month when omitted). It is **idempotent per month**: asking again for a month that exists answers `created: false` with `reason: "already-exists"` and that period's `budgetId`. Pass `asOfDate` explicitly when a task might be retried across a month boundary. `reason: "generation-window-closed"` means the retainer's `generateUntil` has passed; `"company-inactive"` means its client is gone — report either, do not retry around it.

## Bookings

A booking plans a person on a budget line for a date range. It is plan, never worked time, and it never changes a budget's money. List a person's bookings with `resourcing.bookings.list` (`userId` defaults to you; `fromDate` and `toDate` at most 93 days apart; people without time-read-all rights see only their own, and another person's bookings read as empty). Book someone with `resourcing.bookings.create`.

- `allocation` is `{"mode":"hoursPerDay","value":4}` (hours on each working day), `{"mode":"percent","value":50}` (percent of each working day, at most 100), or `{"mode":"total","value":12}` (hours spread over the working days of the range). Working days follow the person's work calendar.
- A booking is `tentative` unless you send `status: "confirmed"`. Only confirmed bookings reduce a person's availability; do not confirm unless the user said the person is committed.
- The line must be a bookable line on an open or draft budget. A retainer template cannot be booked; book the period budget for the month. When the budget has a period, the whole range must fall inside it. A range is at most 366 days. Overlapping bookings for one person are allowed.
- Absence (holiday, sick) is a booking on a line of the workspace Absence budget; read its line ids with `budgets.list`/`budgets.get` rather than guessing. That budget does not exist until someone with budget write access first opens "Set up absence" in the web booking dialog; there is no operation to create it, so if `budgets.list` shows no Absence budget, ask the user to set it up in the web app rather than trying to create one. Confirmed absence reduces a person's capacity and no booking is allocated onto an absent day.
- In the web app a member may create, change and delete a booking for THEMSELVES on an Absence line without budget write access (everything else needs it). `resourcing.bookings.create` is unchanged: it still needs budget write access (the invoices write permission) for everyone.
- `allocation.value` is at most 100000.
- A placeholder is an unfilled role (not a person) that can be booked like one. `resourcing.placeholders.list` returns the active placeholders and their weekly schedules; it never returns a cost rate. A booking's `subject` is `{kind:"user",userId}` or `{kind:"placeholder",placeholderId}`; placeholders are created and edited in the web app only.
- `resourcing.bookings.reassign` moves a CONFIRMED placeholder booking to a workspace member (`bookingId`, `userId`). A tentative booking is refused (confirm it first), as is a target who is not a member. Reassigning re-bases `percent` and `total` bookings onto the person's calendar minus absence, so booked hours can change; it does not warn about an absent or over-capacity person. It needs a `clientOperationId`.
- `resourcing.demand.list` (`budgetId`) shows, for each bookable line of an open or draft budget, the planned quantity, what is booked by people and by placeholders (confirmed and tentative) and what is still unallocated, in the line's unit. A draft budget with a deal is a pipeline plan.
- `resourcing.forecast.list` (`budgetId`, optional `scenarioId`) prices the plan for an open or draft budget: per bookable line the booked hours (confirmed and tentative, people and placeholders), `forecastRevenue` (hours at the line's unit rate for fixed and used lines, zero for lines that are never invoiced) and the budget totals. `forecastCost` and `margin` are salary-derived: they are null unless the caller also holds the cost-rate permission, and also null where no booking has a cost rate. Do not infer or estimate them when null. A person's cost rate is the one in force on the booking's start date. `scenarioId` forecasts a draft scenario's bookings instead of the live ones; scenarios themselves are created and applied in the web app only.
- `resourcing.utilisation.list` (`userIds`, repeated, `fromDate`, `toDate` at most 93 days apart) reports per person the capacity (working calendar minus confirmed absence), confirmed and tentative booked minutes, absence, worked minutes (confirmed time entries), available minutes and the utilisation percent. Members see only themselves; people the caller may not see are left out without a refusal. Scenario bookings never count.
- `resourcing.bookings.create` **requires** a deterministic `clientOperationId`, with the same replay and 409 rules as the budget creates, for example `booking:<userId>:<budgetLineId>:<fromDate>`.

## Required workflow

1. Select the exact workspace and inspect the live `synatra-budgets` capabilities.
2. Resolve the canonical budget ID with `budgets.list`, or the client and project with `synatra-companies` and `synatra-projects`. Never substitute a budget *number* for its ID, and do not guess an ID.
3. Read the budget with `budgets.get`. Note its `status`, `currency`, `kind`, totals, and the exact line you intend to touch by its line ID.
4. Build the smallest change that expresses the request. Never invent a quantity, rate, unit, currency, or period.
5. Show the workspace, the budget, the before/after, and the `clientOperationId` for a create. Ask for explicit approval immediately before the write.
6. Execute with `--confirm yes`. Preserve and surface any approval challenge instead of retrying around it.
7. Re-read the budget and verify the lines and the recomputed totals. State any mismatch or partial outcome plainly; do not claim success from `ok: false`.

## Canonical execution

Use `"$SYNATRA_CLI" request --operation <operation-key> --env "$SYNATRA_WORKSPACE" --input '<json>' --json`. Put path parameters at the top level and take the complete current input contract from the generated reference.

```bash
"$SYNATRA_CLI" request --operation budgets.list --env "$SYNATRA_WORKSPACE" --input '{"status":"open","limit":25}' --json
"$SYNATRA_CLI" request --operation budgets.get --env "$SYNATRA_WORKSPACE" --input '{"budgetId":"BUDGET-ID"}' --json
"$SYNATRA_CLI" request --operation budgets.create --env "$SYNATRA_WORKSPACE" --input '{"clientOperationId":"budget:COMPANY-ID:2026-10:website-support","name":"Website support","companyId":"COMPANY-ID","currency":"GBP","kind":"fixed","lines":[{"name":"Development","unit":"hour","quantity":"40","unitRate":"95.00"}]}' --confirm yes --json
"$SYNATRA_CLI" request --operation budgets.update --env "$SYNATRA_WORKSPACE" --input '{"budgetId":"BUDGET-ID","status":"open"}' --confirm yes --json
"$SYNATRA_CLI" request --operation budgets.lines.create --env "$SYNATRA_WORKSPACE" --input '{"budgetId":"BUDGET-ID","clientOperationId":"budget-line:BUDGET-ID:design","name":"Design","unit":"day","quantity":"3","unitRate":"650.00","hoursPerDay":7.5}' --confirm yes --json
"$SYNATRA_CLI" request --operation budgets.lines.update --env "$SYNATRA_WORKSPACE" --input '{"budgetId":"BUDGET-ID","budgetLineId":"LINE-ID","quantity":"50"}' --confirm yes --json
"$SYNATRA_CLI" request --operation budgets.lines.update --env "$SYNATRA_WORKSPACE" --input '{"budgetId":"BUDGET-ID","budgetLineId":"LINE-ID","billing":"used"}' --confirm yes --json
"$SYNATRA_CLI" request --operation budgets.create --env "$SYNATRA_WORKSPACE" --input '{"clientOperationId":"budget:INTERNAL-PROJECT-ID:2026-11:finance-work","name":"Finance work","projectId":"INTERNAL-PROJECT-ID","currency":"GBP","kind":"fixed"}' --confirm yes --json
"$SYNATRA_CLI" request --operation budgets.lines.delete --env "$SYNATRA_WORKSPACE" --input '{"budgetId":"BUDGET-ID","budgetLineId":"LINE-ID"}' --confirm yes --json
"$SYNATRA_CLI" request --operation budgets.next_period.create --env "$SYNATRA_WORKSPACE" --input '{"budgetId":"RETAINER-ID","asOfDate":"2026-10-01"}' --confirm yes --json
"$SYNATRA_CLI" request --operation budgets.close --env "$SYNATRA_WORKSPACE" --input '{"budgetId":"BUDGET-ID"}' --confirm yes --json
"$SYNATRA_CLI" request --operation budgets.consumption_warnings.list --env "$SYNATRA_WORKSPACE" --input '{"thresholdPercent":90}' --json
"$SYNATRA_CLI" request --operation budgets.service_types.list --env "$SYNATRA_WORKSPACE" --input '{}' --json
"$SYNATRA_CLI" request --operation resourcing.bookings.list --env "$SYNATRA_WORKSPACE" --input '{"userId":"USER-ID","fromDate":"2026-10-05","toDate":"2026-10-11"}' --json
"$SYNATRA_CLI" request --operation resourcing.demand.list --env "$SYNATRA_WORKSPACE" --input '{"budgetId":"BUDGET-ID"}' --json
"$SYNATRA_CLI" request --operation resourcing.forecast.list --env "$SYNATRA_WORKSPACE" --input '{"budgetId":"BUDGET-ID"}' --json
"$SYNATRA_CLI" request --operation resourcing.utilisation.list --env "$SYNATRA_WORKSPACE" --input '{"userIds":["USER-ID"],"fromDate":"2026-10-05","toDate":"2026-10-11"}' --json
"$SYNATRA_CLI" request --operation resourcing.bookings.reassign --env "$SYNATRA_WORKSPACE" --input '{"clientOperationId":"reassign:BOOKING-ID:USER-ID","bookingId":"BOOKING-ID","userId":"USER-ID"}' --confirm yes --json
"$SYNATRA_CLI" request --operation resourcing.bookings.create --env "$SYNATRA_WORKSPACE" --input '{"clientOperationId":"booking:USER-ID:LINE-ID:2026-10-05","userId":"USER-ID","budgetLineId":"LINE-ID","fromDate":"2026-10-05","toDate":"2026-10-09","allocation":{"mode":"hoursPerDay","value":4}}' --confirm yes --json
```

## Reporting

Report money in tenant-aware formatting, never a hard-coded locale or symbol. Report IDs as IDs; this surface returns no links. When a read is refused for permission reasons, say the budget is not visible to this credential rather than that it does not exist. A consumption warning is advisory. `budgets.consumption_warnings.list` returns open budgets newest first, not sorted by consumption: to answer "which are most used up", follow `nextCursor` until `hasMore` is false, then sort by `consumedPercent`. A page can be short or empty with `scanBudgetReached: true`; that is not the end of the list.
