---
name: synatra-workspace-settings
description: "Read and change Synatra workspace admin configuration: tags, custom fields, layouts, templates, list views, teams, bots/API keys, regional settings, workspace name/brand kit, finance/tax profiles, inbox SLA, business hours, email signatures, and the customer agent on the company website with its visitor chats. Only for configuring settings inside Synatra, not external design or merch tasks."
---

# Synatra Workspace Settings

## Canonical capabilities

Tax profiles have separate `sales` and `purchase` scopes and independent workspace defaults. `tax_profiles.list` defaults to sales; use query `scope=purchase` for purchase-order treatments. Set `scope: "purchase"` when creating a purchase profile with `tax_profiles.upsert`. Its scope cannot be changed afterwards. Keep zero-rated, exempt and outside-scope profiles distinct; these purchase treatments have a zero rate. Provider rate catalogues/mappings remain in the integration UI.

<!-- synatra-capability-source -->
Follow the shared preflight once per task (`../shared/synatra-preflight.md` or installed `../.shared/synatra-preflight.md`, relative to the real skill directory). Prefer connected MCP. Use the live tool schema (compact: `synatra_search`) and skip CLI setup and discovery.

For writes and resumed tasks, follow `synatra-task-state.md` beside the resolved shared preflight. Reuse explicit authorization already given for the same concrete action; pass `--confirm yes` only when that action is authorized. A credential grant alone is not write authorization.

For CLI access, run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-workspace-settings --json` once during preflight.

Read [references/operations.generated.md](references/operations.generated.md) for CLI operations and request shapes.

## Workspace domains

Use `workspace_domains_list` to inspect active domains, primary status, ownership
capabilities, `_ca-verify` DNS records, and any prepared Hosted Mail state. Use
`workspace_domains_create` to add a domain, then `workspace_domains_verify` after
the displayed TXT record is published. `workspace_domains_primary_update` changes
the workspace primary domain. `workspace_domains_delete` removes a domain only
after the server confirms that hosted addresses, booking, CMS and other dependent
connections are clear.

Hosted Mail administration is available through the `synatra-email` skill. Hosted
Mail writes require a business workspace, workspace configuration administration,
the current revision, and explicit approval. Activation changes live inbound mail.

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
- [Object model: custom fields, field options, labels, numbering and deal close date defaults](references/object-model.md)
- [Record surfaces: field placement, create templates, list views](references/surfaces.md)
- [Teams and team experiences](references/teams-and-experiences.md)
- [Bots and bot API keys](references/bots.md)
- [Workspace basics: regional settings, name, privacy default history, brand kits](references/workspace-basics.md)
- [Finance and operations: tax, invoice and quote settings, territories, rates, work calendars](references/finance-and-operations.md)
- [Inbox SLA, business hours and email signatures](references/inbox-and-email.md)
- [Customer agent on the website, its content, and website chats](references/customer-agent.md)
