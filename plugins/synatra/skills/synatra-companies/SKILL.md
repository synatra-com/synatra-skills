---
name: synatra-companies
description: "Find, inspect, create, update, and delete Synatra company records through the canonical CLI capability layer. Use for organisations and account records; resolve whether the user means a company rather than a person, lead, or free-text employer before writing."
---

# Synatra Companies

## Canonical capabilities

<!-- synatra-capability-source -->
At the beginning of every task, canonicalize this skill directory with `pwd -P`, resolve the first existing preflight file from `../shared/synatra-preflight.md` (repository layout) or `../.shared/synatra-preflight.md` (installed plugin layout), and follow it completely before using local workspace state or making an API request. The preflight resolves and exports `SYNATRA_CLI`.

For writes and resumed tasks, follow `synatra-task-state.md` beside the resolved shared preflight. Reuse explicit authorization already given for the same concrete action. A credential grant alone is not write authorization.

Every company write needs the user's explicit approval of that write. A request about a quote, deal, order or contact is not approval to create or change a company; when no matching company exists, report that and ask. The CLI refuses `--confirm yes` for `companies.*` writes: pass the operation key, for example `--confirm companies.create`, and only for the write the user approved.

Run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-companies --json` before treating operation support, required permissions, ownership, or transport maturity as factual. Do not maintain a separate endpoint or permission inventory in this skill; prose is only workflow, safety, and interpretation guidance.

Read [references/operations.generated.md](references/operations.generated.md) when selecting an exact operation or constructing a canonical CLI request command.

Use companies only through `synatra-cli`. Do not construct raw HTTP requests or maintain a second field or operation inventory.

## Required workflow

1. Select the exact workspace and inspect live capabilities.
2. Confirm the entity type. A company is an organisation record; do not silently turn a contact's employer text, lead, or workspace team into a company.
3. Resolve with the strongest supplied identifier, preferring an exact website/domain or other unique business identifier over name alone. Use company name plus location or related people when needed. Obtain the canonical `companyId`; if multiple records match, present distinguishing fields and stop before writing.
4. Before create, search for an existing company by domain and exact name to prevent duplicates. Before update or delete, get the complete current record.
5. Build the smallest payload. Show the workspace, company, exact fields changing, and before/after values; for delete, state that the company record is being deleted rather than merely unlinked from contacts or deals. Obtain explicit approval.
6. Execute the canonical operation, then re-read or search to verify the observed state. Treat `ok: false` or a conflicting record as a failed write.
7. Lead with the verified business result and changed fields. Include the domain or location when it distinguishes similarly named organisations; include canonical IDs only when useful.

Never merge similarly named organisations or replace a verified domain solely to resolve a duplicate without explicit direction. Provider-side identifiers are lookup context only unless the generated contract explicitly requests one.

For sparse company context, follow the [context fallback](../synatra-context/SKILL.md#sparse-company-context).
Resolve ambiguity before company-specific correspondence searches as well as
before writes. Use the canonical domain and explicit contact associations as
evidence; do not infer missing relationships or create links from search hits.

## Client and company notebooks

For client documents, use `synatra-notebook` and its
[record-home workflow](../synatra-notebook/references/record-homes.md). Resolve
the company by canonical ID/domain first, then use its Docs tab's **Notebook
home** link to verify the actual home. A company-named page under Companies,
even with an ordinary company entity link, is not proof of native home identity.
The home is created lazily and can contain project homes as well as authored
pages. Preserve native placement and privacy; use topical hubs as links rather
than creating a second company wrapper or moving the native home by guesswork.

## Canonical execution

```bash
"$SYNATRA_CLI" request --operation <generated-operation-key> --env "$SYNATRA_WORKSPACE" --input '<generated-input-json>' --json
```

Add `--confirm <operation-key>` (for example `--confirm companies.update`) only after approval of that write. The bundled `scripts/synatra-companies.sh` is a compatibility launcher for the same CLI syntax; it has no separate company contract.

## Owner, team, territory and supplier

`companies.update` sets `ownerId` (an active workspace member's user id),
`teamId`, `territoryId` and `isSupplier`. Send `null` to clear an owner, team or
territory. A non-member owner is refused with a 400 naming `ownerId`. Suppliers
appear in `purchase_orders.suppliers.list`.

```bash
"$SYNATRA_CLI" request --operation companies.update --env "$SYNATRA_WORKSPACE" --input '{"companyId":"<companyId>","ownerId":"<userId>"}' --confirm companies.update --json
```

To allocate many clients, there is no bulk operation: the web bulk Owner edit
also updates one company at a time. Show the full company → owner list, get one
approval for it, then run one `companies.update` per company and report any
that failed. Company writes are rate-limited per workspace; on a 429, wait and
continue.

## Filter by custom field

Get field keys and types from `custom_fields.list` (`{"objectType":"company"}`).
Only active fields with `isFilterable` work: `user` and `select` take `equals`
(or `is_any_of` with one value), `boolean` takes `equals`, `number` takes
`equals`, `not_equals`, `greater_than`, `greater_than_or_equals`, `less_than`
or `less_than_or_equals`. Conditions are ANDed; at most 32 on 5 distinct
fields. Use the bare key, not `cf:<key>`.

```bash
"$SYNATRA_CLI" request --operation companies.list --env "$SYNATRA_WORKSPACE" --input '{"customFieldFilters":[{"fieldKey":"key_account","operator":"equals","value":true}]}' --json
```

The count is unknown (`totalCount: -1`); follow `nextCursor` while `hasMore` is
true. An unknown or non-filterable field is a 400 naming the cause, never an
empty list.
