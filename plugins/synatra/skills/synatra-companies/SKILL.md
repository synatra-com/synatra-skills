---
name: synatra-companies
description: "Find, inspect, create, update, and delete Synatra company records. Use for organisations and account records; resolve whether the user means a company rather than a person, lead, or free-text employer before writing."
---

# Synatra Companies

## Canonical capabilities

<!-- synatra-capability-source -->
Follow the shared preflight once per task (`../shared/synatra-preflight.md` or installed `../.shared/synatra-preflight.md`, relative to the real skill directory). Prefer connected MCP. Use the live tool schema (compact: `synatra_search`) and skip CLI setup and discovery.

For writes and resumed tasks, follow `synatra-task-state.md` beside the resolved shared preflight. Reuse explicit authorization already given for the same concrete action. A credential grant alone is not write authorization.

Every company write needs the user's explicit approval of that write. A request about a quote, deal, order or contact is not approval to create or change a company; when no matching company exists, report that and ask.

<!-- mcp:omit -->
The CLI refuses `--confirm yes` for `companies.*` writes: pass the operation key, for example `--confirm companies.create`, and only for the write the user approved.
<!-- /mcp:omit -->

For CLI access, run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-companies --json` once during preflight.

Read [references/operations.generated.md](references/operations.generated.md) for CLI operations and request shapes.

Use companies only through the verified Synatra connection. Do not construct raw HTTP requests or maintain a second field or operation inventory.

## Required workflow

1. Select the exact workspace and inspect live capabilities.
2. Confirm the entity type. A company is an organisation record; do not silently turn a contact's employer text, lead, or workspace team into a company.
3. Resolve with the strongest supplied identifier, preferring an exact website/domain or other unique business identifier over name alone. Use company name plus location or related people when needed. Obtain the canonical `companyId`; if multiple records match, present distinguishing fields and stop before writing.
4. Before create, search for an existing company by domain and exact name to prevent duplicates. A create or edit onto a domain another company uses is refused with `COMPANY_DOMAIN_IN_USE` and its `existingCompanyId`; use that company, or leave the domain out for a separate branch. Before update or delete, get the complete current record.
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

<!-- mcp:omit -->
```bash
"$SYNATRA_CLI" request --operation <generated-operation-key> --env "$SYNATRA_WORKSPACE" --input '<generated-input-json>' --json
```

Add `--confirm <operation-key>` (for example `--confirm companies.update`) only after approval of that write. The bundled `scripts/synatra-companies.sh` is a compatibility launcher for the same CLI syntax; it has no separate company contract.
<!-- /mcp:omit -->
<!-- mcp:only
Call the tool for the operation: the operation key with `.` replaced by `_`, for example `companies_list`. Take the inputs from its live schema. Write only after approval.
-->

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

## Lifecycle stage

To move a company to another lifecycle stage (for example Prospect to Active), first resolve the target stage ID from `lifecycle.pipelines.list` with `objectType: "company"` (see `synatra-pipelines`).

```bash
"$SYNATRA_CLI" request --operation lifecycle.pipelines.list --env "$SYNATRA_WORKSPACE" --input '{"objectType":"company"}' --json
```

Then update the company with `companies.update`, passing `lifecycleStageId`. You may send `lifecycleStageId` on its own or alongside other company fields. Omit `lifecyclePipelineId` to stay in the company's current pipeline; pass `lifecyclePipelineId` together with `lifecycleStageId` when moving to a stage in a different pipeline (sending `lifecyclePipelineId` without `lifecycleStageId` is refused).

```bash
"$SYNATRA_CLI" request --operation companies.update --env "$SYNATRA_WORKSPACE" --input '{"companyId":"<companyId>","lifecycleStageId":"<stageId>"}' --confirm companies.update --json
```

Moves run through the canonical lifecycle path, so pipeline transition rules, required fields, permissions, history and automations all apply. Integration-connected companies (such as Xero or HubSpot) still allow lifecycle stage updates.

## Addresses

The main address is `streetAddress`, `city`, `stateRegion`, `postalCode` and
`country`. `companies.get` also returns named `addresses`, each with an `id` and
its billing and delivery default flags. Change one at a time with `addressWrite`
on `companies.update`: omit `id` to add one (`label` and `address` are required),
or pass the `id` to change it. `address` replaces the whole address, so send every
line. Setting a default moves it from the previous address. Archive with
`isArchived: true`; there is no delete. Quotes and invoices do not use the billing
default yet.

```bash
"$SYNATRA_CLI" request --operation companies.update --env "$SYNATRA_WORKSPACE" --input '{"companyId":"<companyId>","addressWrite":{"label":"Accounts office","address":{"streetAddress":"40 Queen Square","city":"Bristol"},"isDefaultBilling":true}}' --confirm companies.update --json
```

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

## Change history

To answer who changed a field on a company and when, use `change_history.record.list` with `objectType: "company"` and the record's id as `entityId` (MCP `change_history_record_list`). The `synatra-capabilities` skill describes the filters and paging.

## Merging duplicate companies and resolving sync problems

To preview or merge duplicate companies (including settling Xero, Unleashed, or other external integration links), use `record_merges.preview` and `record_merges.execute` with `objectType: "company"`. To inspect or resolve integration sync problems possible duplicates (`POSSIBLE_DUPLICATE_COMPANY`) or post-merge `MERGED_DUPLICATE_EXTERNAL_ID` reminders on a company, use `sync_problems.list`, `sync_problems.ignore`, `sync_problems.restore`, and `sync_problems.allow_reimport`. Always preview first and get explicit approval before merging or changing sync problems; `synatra-capabilities` documents the full inputs and permissions.

To remove integration ownership from an `external_master` company so it can be edited or deleted in Synatra (without mutating the remote provider), use `companies.unlink_integration` (requires the companies write permission and write access to the company). Omit `source` and `configId` to unlink all connected integrations, or pass both together to unlink one connection. `suppressReimport` defaults to `true` so future inbound syncs skip the unlinked provider ID; inspect or clear active suppressions with `externalIdentities.suppressions.list` and `externalIdentities.suppressions.clear`.
