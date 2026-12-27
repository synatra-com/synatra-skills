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

### Forwarding addresses

A forwarding address sends mail for one exact address on a verified workspace
domain to one outside mailbox, for example `hello@client.com` to a Gmail account.
It needs no marketing sender or email sending setup.

1. Read `workspace.domains.forwarding.list`. `status` is `forwarding` when the
   domain forwards now. `not_verified` needs ownership verification first.
   One domain can forward some addresses and have Synatra Mail mailboxes on
   others. Each address does one of the two.
2. Add the address with `workspace.domains.forwarding.create` **before** the MX
   records change. The relay has it within two minutes. There is no catch-all.
3. Read `workspace.domains.forwarding.dns.get` for the MX records and the complete
   merged SPF record. Publish the SPF record as given; it keeps the senders that
   the domain allows now. `otherMx` lists the mail servers to remove at the switch.
   Do not use this for a domain whose people have mailboxes at another provider:
   changing MX moves all mail for the domain.
4. `workspace.domains.forwarding.update` changes the destination and
   `workspace.domains.forwarding.delete` stops it. After the switch, mail to a
   removed address is refused.

Refusals: `FORWARDING_ADDRESS_TAKEN` (a mailbox, alias, invitation, sender or
destination has it), `FORWARDING_DESTINATION_INVALID` (use a normal mailbox),
`FORWARDING_DESTINATION_SAME_DOMAIN` (use a mailbox on another domain),
`FORWARDING_DOMAIN_NOT_FOUND`, `FORWARDING_DOMAIN_NOT_VERIFIED`,
`FORWARDING_LIMIT_REACHED`. A new mailbox on an address that forwards now is
refused with `HOSTED_ADDRESS_FORWARDS`: delete the forwarding address first.

`workspace.domains.email_sending.delete` removes an email sending setup that is not
active. If its capability has `verifiedAt`, it worked before: check DNS first. Take `domainConnectionId` from `ownership.connectionId` in
`workspace.domains.list` when its capabilities include `emailSending`. Ownership
and redirects stay. It is refused with `EMAIL_SENDING_ACTIVE` or `EMAIL_SENDING_IN_USE`.

Forwarding sends incoming mail outside the workspace. Before a write, show the
person the exact address and destination, and get approval.

```bash
"$SYNATRA_CLI" request --operation workspace.domains.forwarding.list --env "$SYNATRA_WORKSPACE" --json
"$SYNATRA_CLI" request --operation workspace.domains.forwarding.create --env "$SYNATRA_WORKSPACE" --input '{"address":"hello@example.com","forwardToAddress":"owner@example.net"}' --confirm yes --json
"$SYNATRA_CLI" request --operation workspace.domains.forwarding.delete --env "$SYNATRA_WORKSPACE" --input '{"address":"hello@example.com"}' --confirm yes --json
```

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
