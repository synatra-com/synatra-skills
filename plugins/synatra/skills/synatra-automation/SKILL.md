---
name: synatra-automation
description: "Build, check, try and control Synatra automation workflows through synatra-cli or MCP: read the trigger and action catalog, create and edit workflows (always created off), validate them, preview schedules, simulate them with a sample record, and — only when the person asks — turn them on or run them now; list, read and cancel runs, and archive workflows. Use when a user wants an automation, a scheduled job, a 'when X happens do Y' rule, or to see or stop what a workflow did."
---

# Synatra Automation

## Canonical capabilities

<!-- synatra-capability-source -->

At the beginning of every task, canonicalize this skill directory with `pwd -P`, resolve the first existing preflight file from `../shared/synatra-preflight.md` (repository layout) or `../.shared/synatra-preflight.md` (installed plugin layout), and follow it completely before using local workspace state or making an API request. The preflight resolves and exports `SYNATRA_CLI`. For writes and resumed work, follow `synatra-task-state.md` beside the preflight.

Before any write, show the exact workspace and payload, obtain explicit user approval, and only then add `--confirm yes`. A credential grant or server approval policy never substitutes for that approval. Preserve and surface any approval challenge instead of retrying around it.

Run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-automation --json` before treating operation support, required permissions, ownership, or transport maturity as factual. Do not maintain a separate endpoint inventory in this skill.

Read [references/operations.generated.md](references/operations.generated.md) when selecting an exact operation or constructing a canonical CLI request. Use `request --env <workspace> --operation <operation> --input '<flat JSON>' --json`; discover inputs with `capabilities explain <operation> --input-only --json`. MCP exposes the same operations with dots replaced by underscores.

## The order of work

A workflow is a trigger plus an ordered list of steps. The saved `steps` are the only executable definition. Work in this order and never skip ahead:

1. **Read the catalog.** `automation.catalog.list` lists triggers and actions with each action's `sideEffect` (`external_send` reaches people outside the workspace, `external_call` reaches another system, `internal_write` changes Synatra records, `none`). `automation.catalog.get` returns an action's `configSchemaJson` (the JSON Schema of its step `config`), its inputs and outputs, and the values it writes for later steps. Build every step from the catalog; never invent an action key, a trigger key or a config field.
2. **Validate.** `automation.workflows.validate` checks a saved `workflowId` or an unsaved `definition` (`{trigger, steps}`) and returns `blockers` and `advisories`. Validation is **not a run**: nothing is read from customers, sent or created.
3. **Preview the schedule** of a scheduled workflow with `automation.workflows.preview_schedule` and show the person the next runs in their own time zone.
4. **Simulate.** `automation.workflows.simulate` walks the workflow with a sample — the workflow's last trigger event, a contact, company, deal or lead, or typed `values` — and returns a timeline: `would_run` (what the step would do), `would_skip` (with the condition trace), `would_wait_until`, `would_fail` (a check the real run would fail on, with its reason — the run stops there unless the step continues on error, and `stoppedByStepId` says where), or `unknown` when a step depends on a real action's output. Supply `mockOutputs` to see further, and say plainly which steps used sample values. Simulation is **not a run** either. A sample the person can't fully see is refused; do not look for a way around that.
5. **Create** with `automation.workflows.create`. It is always created **off**.
6. **Turn on** with `automation.workflows.activate` — **only when the person explicitly asks** for that workflow to be turned on. Each call needs approval of that exact request. Turning on does not enrol existing records: say so.
7. **Run now** with `automation.workflows.run` — **only when the person explicitly asks** for a real run. It sends, creates and changes things. Show the `effects` it lists, sends to people first. Pass the `expectedVersion` of the workflow you showed them: the run is approved for that version, and a **409 `WORKFLOW_VERSION_CONFLICT`** means it changed since — read it again and ask again before running. A workflow that is off needs `allowInactive: true`, which also needs the person's explicit say-so.

Never present validation or simulation as proof that something happened, and never describe a real run as a "test".

## Building steps

- **Conditions.** `conditions` is a list that must all be true. For any/all logic use `conditionGroups` (one level of `{match: "all"|"any", conditions}`) combined by `conditionMatch`. Compare against the variable's real type: numbers as numbers, yes/no as `true`/`false`.
- **Branches.** Adjacent steps that share a `branchPath.branchId` are one branch: its paths are checked top to bottom, the first match runs, and a last path with `otherwise: true` (and no conditions) catches the rest. With no match and no otherwise path, the run carries on after the branch.
- **Jumps.** `onSuccess` and `onFailure` may only jump to a **later** step id; backward jumps are refused.
- **Values from earlier steps.** A step can use what an earlier step produced as `{{steps.<stepId>.<field>}}` (or a `<field>Path` value `steps.<stepId>.<field>`). The catalogue entry's `results` lists each action's fields; a `parse: "json"` field can be read below its name, e.g. `{{steps.lookup.json.customer.email}}`. The step must be able to run before the one that uses it (not a later step, not another path of the same branch); validation refuses anything else. Use letters, digits, `-` and `_` in step ids you want to reference.
- **Steps on update** are replaced whole. Read the workflow, change the list, and send the complete list back with the step `id`s unchanged.
- **Actions that check their own config** return `configSchemaJson: "{}"`:
  - `campaign.prepare_maintenance_draft` (needs a weekly Monday schedule in a named time zone, or a manual trigger): `timeZone`; `dateRule` `{kind: "second_sunday_after_patch_tuesday", windowStart: "HH:MM", windowEnd: "HH:MM"}`; `campaignName`; `templateId`; `placeholders` (1–20 of `{token: "[[NAME]]", value}` where value is one of `patch_tuesday_date`, `maintenance_start_date`, `maintenance_start_time`, `maintenance_end_date`, `maintenance_end_time`, `maintenance_window`); `audience` (`{sourceType: "segment", segmentId}`, `{sourceType: "listview", listViewId}` or `{sourceType: "workspace"}`); `consentPolicy` (`implicit`, `explicit` or `double_opt_in` — ask the person, never assume); `sender` (`{sendSource: "connected_mailbox", fromAddress, fromName?, replyToAddress?}` or `{sendSource: "marketing_provider", domainConnectionId, marketingSenderIdentityId?, preferenceTopicId?, fromAddress?, fromName?, replyToAddress?}`); `reviewerUserId`. It prepares a draft for review and never sends; only the workflow's owner may save it.
  - `email.find_matches` (mailbox matching: `version: 1`, `mailboxAddress`, `receivedAfter`, `maxItemsPerRun` 1–100, `profile` `{version: 1, name, criteria, rules}`) and email forwarding are hidden or internal: they are set up in the Synatra builder by the mailbox's owner. Do not try to create them here.
- Schedules (trigger `type: "scheduled"`, `config.schedule`): `{type: "daily", hour, minute, timeZone}`, `{type: "weekly", dayOfWeek: "monday", hour, minute, timeZone}`, `{type: "monthly", dayOfMonth: 1-31|"last", hour, minute, timeZone}` or `{type: "monthly", weekOfMonth: 1-4|"last", dayOfWeek, hour, minute, timeZone}`. `dayOfWeek` is a lowercase English day name (`"sunday"` to `"saturday"`), never a number. Use an IANA time zone and confirm it with the person.

## Changes, retries and errors

- Every change after creation carries `expectedVersion` from your latest read. A **409 `WORKFLOW_VERSION_CONFLICT`** means someone else changed the workflow: read it again, reapply only the person's change, show the new payload, and retry. Never overwrite blindly.
- `create`, `activate`, `archive` and `run` take an `operationId`. Build it **deterministically** from the request (for example the workflow name and the person's request time) and reuse it on a retry after a lost response: the first result comes back and the effect is never repeated. A **409 `IDEMPOTENCY_KEY_REUSED`** means that id was already used for a different request: stop and check; do not invent a new id to force the write through.
- `update` cannot turn a workflow on or off. Editing a workflow with email matching, loops or forwarding turns it off until it is turned on again: tell the person.
- `activate` is refused with 400 while blockers remain. Read them with `automation.workflows.validate`, explain each one, fix what the person approves, and validate again.
- `automation.workflows.deactivate` stops new runs only; runs in progress continue. `automation.runs.cancel` stops a run's remaining steps; anything already sent or created stays. `automation.workflows.archive` turns a workflow off and removes it from lists; with `cancelRunsInProgress` it also cancels runs still going.
- A 404 means the workflow, run or entry is not visible to this credential (another person's routine reads the same as one that doesn't exist): say that it is not visible, not that it does not exist.

## Runs

- `automation.workflows.list` and `automation.runs.list` page with `limit` and `cursor`. A page can be short, even empty, while `hasMore` is true: keep paging until it is false before saying "there are none".
- `automation.runs.get` shows each step's status, attempts, skip reason and condition trace. `valuesHidden: true` means the run came from an email thread this person can't see; report that the values are withheld rather than guessing them.
- A queued notification is queued, not delivered. Report exactly what the run says, and do not claim success from `ok: false`.
- Format every time with tenant-aware formatting in the person's time zone, never a hard-coded locale.
