---
name: synatra-briefing
description: "Set up and read someone's Synatra daily briefing (Briefing v2) through synatra-cli: group mail categories into bundles, choose Status or Highlights per category, schedule the briefing, read or refresh today's edition, and catch up on one mail thread. Use when a user asks to set up or change their digest or briefing, stop or start including a kind of mail, put a client on status lines, change when the briefing arrives, read their briefing, or asks 'catch me up on this thread'. Personal credential only; use synatra-digest for the older workspace digest."
---

# Synatra Briefing

## Canonical capabilities

<!-- synatra-capability-source -->

At the beginning of every task, canonicalize this skill directory with `pwd -P`, resolve the first existing preflight file from `../shared/synatra-preflight.md` (repository layout) or `../.shared/synatra-preflight.md` (installed plugin layout), and follow it completely before using local workspace state or making an API request. The preflight resolves and exports `SYNATRA_CLI`.

For writes and resumed tasks, follow `synatra-task-state.md` beside the resolved shared preflight. Reuse explicit authorization already given for the same concrete action; pass `--confirm yes` only when that action is authorized. A credential grant alone is not write authorization.

Run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-briefing --json` before treating operation support, required permissions, ownership, or transport maturity as factual. Do not maintain a separate endpoint or permission inventory in this skill; prose is only workflow, safety, and interpretation guidance.

Read [references/operations.generated.md](references/operations.generated.md) when selecting an exact operation or constructing a canonical CLI request.

## Whose briefing, which workspace

A briefing belongs to one person. Every operation runs as the owner of the personal credential and refuses scoped assistants, service accounts and legacy keys; a refusal means "use the person's own credential", not "no briefing exists". Each call covers exactly the selected workspace: the edition and the schedule you save are for that workspace only. Briefings that combine several workspaces or the personal workspace are set up in the Synatra app; if `briefing.schedule.get` reports `selection` as `includes_others` or `other_workspace`, the API refuses to change or turn off that schedule (409 `BRIEFING_SCHEDULE_OTHER_SELECTION`); tell the user to change it in the Synatra app instead of retrying.

## The model in one paragraph

Mail arrives in **categories**. The user groups categories into **bundles** (sections of their briefing, in their order). Each category has a **mode**: `status` (one line per conversation that moved, with who it is waiting on), `highlights` (items worth knowing), `if_needed` (only when something needs them) or `never`. The workspace sets a **default** mode per category; each person may **override** it for themselves. The **edition** is today's briefing built from that; the **schedule** decides when it is prepared and delivered.

A person's own mode for a category is also their **morning brief stop** on that line in Your lines (`synatra-email`, `lines get`): `status` and `highlights` read as a stop that always reaches the brief, `if_needed` as one that reaches it only when something needs them, `never` as no stop. Setting an override here moves that stop and records the change in their lines history; adding the stop there sets the override. It is one setting, so change it in one place and re-read the other before writing again. Adding the stop there also puts the category in the person's first bundle (or a new private "Message rules" bundle) when it is in none, because the edition shows only bundled categories. Workspace defaults are never copied into anyone's lines.

## Guided setup for someone's briefing

1. Select the workspace explicitly and inspect the live `synatra-briefing` capabilities.
2. Read what exists: `briefing.categories.list` (pass `categoryKeys` for categories the user names that are not listed yet) and `briefing.bundles.list`. Summarise the bundles and each category's effective mode before proposing changes.
3. Agree the shape with the user in plain words: which categories they want as Status (live conversations with clients or colleagues), which as Highlights (newsletters, industry news), which to hide (`never`).
4. Create bundles with `briefing.bundles.command` (`type: "create"`) and **`privacyMode: "private"`** unless the user explicitly asks to share with groups or the whole workspace. Move categories between their own bundles with `type: "move"`.
5. Set modes with `briefing.categories.override.set`, one category per call, passing the latest `overridesRevision` as `expectedRevision` and re-reading between calls. `mode: null` clears the override and follows the workspace default.
6. Save the schedule with `briefing.schedule.save` (time zone, `concise` or `expanded`, `weekdays` or `daily`, minute of the day), passing the revision from `briefing.schedule.get`. `settings: null` turns it off. Only a schedule whose `selection` is `this_workspace` (or no schedule) can be saved or turned off here.
7. Show the result: `briefing.edition.refresh` then `briefing.edition.get` in the user's time zone.

For every write: show the workspace and exact payload, get approval, then run with `--confirm yes`. Generate one `requestId` per intended change and reuse it only to retry that same change. A retry of the most recent change to that row or bundle returns its receipt with `duplicate: true`; an older `requestId` after a later write returns a stale-revision error — re-read and retry, do not treat it as a conflict to confirm. The same id with a different payload is refused.

## Safety

- Everything here changes only the caller's own briefing, **except** `briefing.categories.default.set`, which changes the workspace default for every member without an override. Use it only on an explicit instruction to change the workspace default, name that effect before asking for approval, and never use it to express the user's personal preference. It needs mail write access; a refusal is final for this credential.
- Bundles stay private by default. Sharing (`groups` or `workspace`) exposes the bundle's name and categories to others; only do it on request. A copy of someone else's bundle starts private and belongs to the caller.
- Only the owner changes a bundle. Deleting a bundle others subscribe to removes it from their briefings too; if the receipt still carries a `bundleId`, the delete must be repeated until it is `null`.
- A revision conflict means someone (or another device) changed the settings: re-read and confirm with the user, never retry blindly with a fresh revision.

## Reading an edition honestly

- `needsRefresh: true` or `edition: null` means there is no current edition for this workspace and time zone; refresh first, and say so.
- `coverage` per workspace and per bundle can be `partial` (a source was capped or unavailable) or `unavailable`. Report it; a partial edition is never "all clear".
- A status line with `stale: true` predates the thread's newest mail; say the summary may be behind. `movedSince` and `newMessages` describe change since the previous edition (`since`).
- `needsYou` is required work regardless of bundle; lead with it.
- Items the user cannot see are simply absent. Never infer hidden mail from gaps or counts.

## End of day and Weekend

The schedule read shows which editions are enabled and when each next runs. End of day follows the owner's working-hours end and the schedule's cadence. Weekend is Saturday at 09:00 in the schedule's time zone. To change editions on an existing schedule, pass `editions` with only the switches you want to change (`morning`, `endOfDay`, `weekend`) and the latest `expectedRevision`. You can omit `settings` to keep timing and selection. Turning off an edition leaves its Message rules in place.

Read live rule mail with `briefing.rule_mail.get`. Pass `edition` (`endOfDay` or `weekend`) and the edition's local `date`, or omit the date for the pending view over the past seven days. An expired date has no available edition. Label incomplete counts as lower bounds and report unavailable workspace mail separately.

## Catch me up on a thread

`briefing.thread.catchUp.get` takes the `threadId` from a status line (or the mail skill). It returns the current state, key moves and `waitingOn` (`you`, `them` or `nobody`). `state: null` means no summary exists yet; `pending: true` means one is being generated; `stale: true` means newer mail arrived since it was written; `coverage: "partial"` means older messages were not read. A thread the caller cannot see answers not found; say it is not available to them, never that it does not exist.

## Canonical execution

Use `"$SYNATRA_CLI" request --operation <operation-key> --env "$SYNATRA_WORKSPACE" --input '<json>' --json`. Put path parameters and body fields at the top level and take the complete current input contract from the generated reference.

```bash
"$SYNATRA_CLI" request --operation briefing.categories.list --env "$SYNATRA_WORKSPACE" --input '{}' --json
"$SYNATRA_CLI" request --operation briefing.bundles.command --env "$SYNATRA_WORKSPACE" --input '{"requestId":"bundle:clients:1","operation":{"type":"create","bundle":{"label":"Clients","categoryKeys":["clients"],"privacyMode":"private"}}}' --confirm yes --json
"$SYNATRA_CLI" request --operation briefing.categories.override.set --env "$SYNATRA_WORKSPACE" --input '{"categoryKey":"newsletters","mode":"highlights","expectedRevision":3,"requestId":"mode:newsletters:1"}' --confirm yes --json
"$SYNATRA_CLI" request --operation briefing.schedule.save --env "$SYNATRA_WORKSPACE" --input '{"expectedRevision":0,"settings":{"timeZone":"Europe/London","depth":"concise","cadence":"weekdays","minuteOfDay":450}}' --confirm yes --json
"$SYNATRA_CLI" request --operation briefing.edition.get --env "$SYNATRA_WORKSPACE" --input '{"timeZone":"Europe/London"}' --json
"$SYNATRA_CLI" request --operation briefing.thread.catchUp.get --env "$SYNATRA_WORKSPACE" --input '{"threadId":"THREAD-ID"}' --json
```
