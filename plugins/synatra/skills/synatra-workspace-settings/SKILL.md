---
name: synatra-workspace-settings
description: "Read and change Synatra workspace configuration through synatra-cli: list the tag catalogue and archive obsolete tags, custom fields and object settings (field options, labels, numbering, project delivery role rosters, lead conversion mappings), record layouts, create templates and list views, workspace teams and team experiences, workspace bots and their API keys, regional settings, workspace name and brand kits, finance settings (tax profiles, invoice settings, territories, user rates, work calendars; quote settings read-only), and inbox SLA, business hours and email signatures. Use when an admin or the synatra-onboarding skill wants to configure how a workspace works. Inviting users, access-control roles and permissions, and mailbox connection or sharing stay in the app."
---

# Synatra Workspace Settings

## Canonical capabilities

Tax profiles have separate `sales` and `purchase` scopes and independent workspace defaults. `tax_profiles.list` defaults to sales; use query `scope=purchase` for purchase-order treatments. Set `scope: "purchase"` when creating a purchase profile with `tax_profiles.upsert`. Its scope cannot be changed afterwards. Keep zero-rated, exempt and outside-scope profiles distinct; these purchase treatments have a zero rate. Provider rate catalogues/mappings remain in the integration UI.

<!-- synatra-capability-source -->
At the beginning of every task, canonicalize this skill directory with `pwd -P`, resolve the first existing preflight file from `../shared/synatra-preflight.md` (repository layout) or `../.shared/synatra-preflight.md` (installed plugin layout), and follow it completely before using local workspace state or making an API request. The preflight resolves and exports `SYNATRA_CLI`.

For writes and resumed tasks, follow `synatra-task-state.md` beside the resolved shared preflight. Reuse explicit authorization already given for the same concrete action; pass `--confirm yes` only when that action is authorized. A credential grant alone is not write authorization.

Run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-workspace-settings --json` before treating operation support, required permissions, ownership, or transport maturity as factual. Do not maintain a separate endpoint or permission inventory in this skill; prose is only workflow, safety, and interpretation guidance.

Read [references/operations.generated.md](references/operations.generated.md) when selecting an exact operation or constructing a canonical CLI request command.

## Rules for every area

- **Read before you write.** Use the area's list/get operation first, and change the
  existing item rather than creating a near-duplicate.
- **Workspace configuration affects everyone.** Confirm the exact change (object,
  field, team, value) with the admin before writing. Deletes are destructive: say what
  data or layouts depend on the item and ask separately.
- **Creates take a stable `clientOperationId`.** Reuse the same id when retrying a
  create whose response was lost.
- **Revisions.** Where an operation returns a revision, send it back unchanged on the
  next write; a conflict means someone else edited it — re-read and re-plan.
- **Stays in the app:** inviting users, access-control roles and permissions, workspace admin changes,
  removing members, connecting mailboxes and mailbox sharing or privacy.

## Areas

Read the reference for the area you are changing:

<!-- wcfg-areas: one line per area, kept in slice order -->
- [Workspace tag catalogue and archiving obsolete tags](references/tags.md)
- [Object model: custom fields, field options, labels, numbering](references/object-model.md)
- [Record surfaces: field placement, create templates, list views](references/surfaces.md)
- [Teams and team experiences](references/teams-and-experiences.md)
- [Bots and bot API keys](references/bots.md)
- [Workspace basics: regional settings, name, privacy default history, brand kits](references/workspace-basics.md)
- [Finance and operations: tax, invoice and quote settings, territories, rates, work calendars](references/finance-and-operations.md)
- [Inbox SLA, business hours and email signatures](references/inbox-and-email.md)
