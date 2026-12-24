---
name: synatra-deals
description: "Read and safely manage Synatra CRM deals. Use when a user wants to find or inspect opportunities, create a deal, update commercial details, custom-field values or ownership, move a deal between lifecycle stages, or delete a deal."
---

# Synatra Deals

## Canonical capabilities

<!-- synatra-capability-source -->
Follow the shared preflight once per task (`../shared/synatra-preflight.md` or installed `../.shared/synatra-preflight.md`, relative to the real skill directory). Prefer connected MCP. Use the live tool schema (compact: `synatra_search`) and skip CLI setup and discovery.

For writes and resumed tasks, follow `synatra-task-state.md` beside the resolved shared preflight. Reuse explicit authorization already given for the same concrete action. A credential grant alone is not write authorization.

Every deal write needs the user's explicit approval of that write. A request about a quote, order, company or contact is not approval to create or update a deal, change its line items or move its stage; stop and ask.

<!-- mcp:omit -->
The CLI refuses `--confirm yes` for `deals.*` writes: pass the operation key, for example `--confirm deals.update`, and only for the write the user approved.
<!-- /mcp:omit -->

For CLI access, run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-deals --json` once during preflight.

Read [references/operations.generated.md](references/operations.generated.md) for CLI operations and request shapes.

## Intent routing

- Use list/search for pipeline questions and to resolve an opportunity; use get for a single authoritative record.
- Use create only for a genuinely new opportunity. Search the same company/contact, title, and pipeline first to avoid a duplicate.
- In Synatra's standard commercial lifecycle (**Deal → Quote → Accepted → Deal stage advances → Order → Shipment → Invoice**), start new sales and customer PO requests as Deals rather than standalone orders — especially when an ERP like Unleashed is connected, where mapped Deal stages create and sync the sales order.
- Keep **internal CRM context** in `description` or activity notes (`synatra-activity-notes`), and put **customer/order-facing details** in `orderComments`, `referenceNumber` (Customer PO #), `deliveryAddress`, and `deliveryInstructions` — those public-facing fields carry over automatically onto orders created from the deal.
- Use update for commercial fields, ownership, associations, or lifecycle placement. Resolve owners with `synatra-directory` and pipeline/stage IDs and meaning with `synatra-pipelines`.
- Treat delete as destructive. Do not substitute deletion for closing, losing, archiving, or moving a deal to a terminal stage.

## Required workflow

1. Select the exact workspace and inspect live capabilities.
2. Resolve the deal using the strongest supplied context: canonical ID, company/contact, exact title, pipeline/stage, and other distinguishing details. If multiple deals remain plausible, show the smallest useful comparison and ask the user to choose.
3. Read the complete current deal before a write. Resolve every related canonical Synatra ID; never substitute provider-side identifiers.
4. Build the smallest patch that expresses the request. Preserve the user's currency and date meaning, and never invent value, probability, close date, owner, pipeline, or stage.
5. Before approval, show the workspace, deal, before/after fields, and consequences. For a lifecycle stage change, name the source and destination stages and warn that configured stage-driven automations or external integrations may run.
6. Execute only after explicit approval of this write (CLI: confirm with the operation key, `--confirm deals.update`); preserve any approval challenge, and re-read the deal.
7. Report the verified business outcome in human terms, including before/after values and any side effect or verification mismatch. Do not claim success from `ok: false`.

## Canonical execution

Use `"$SYNATRA_CLI" request --operation <operation-key> --env "$SYNATRA_WORKSPACE" --input '<json>' --json`. Place path parameters at the top level; take the complete input contract from the generated reference.

```bash
"$SYNATRA_CLI" request --operation deals.list --env "$SYNATRA_WORKSPACE" --input '{"search":"Acme","limit":20}' --json
"$SYNATRA_CLI" request --operation deals.get --env "$SYNATRA_WORKSPACE" --input '{"dealId":"DEAL-ID"}' --json
"$SYNATRA_CLI" request --operation deals.create --env "$SYNATRA_WORKSPACE" --input '{"title":"Renewal","companyId":"COMPANY-ID"}' --confirm deals.create --json
```

## Custom-field values

`deals.create` and `deals.update` accept a `customFields` JSON map keyed by the
object's `fieldKey`; resolve field definitions through `synatra-workspace-settings`.
Read existing values from `metadata.customFields` before an update. Omission keeps
them; a supplied map replaces the complete map; `{}` clears it. To change one
field, include the unchanged values too. Other metadata, including integration
links, is preserved. The map is bounded to 100 fields and 64 KiB of JSON.

```bash
"$SYNATRA_CLI" request --operation deals.update --env "$SYNATRA_WORKSPACE" --input '{"dealId":"DEAL-ID","customFields":{"contract_type":"Design and build","po_number":"PO-123"}}' --confirm deals.update --json
```

This example replaces all custom-field values. Preserve the current map unless
the user authorised a complete replacement or clear.

## Find a company's deals

`deals.list` has no company filter, and `search` does not match the company's
name. List with `status` (for example `open`), follow `nextCursor`, and keep the
deals whose `companyId` matches.

## Filter by custom field

Get field keys and types from `custom_fields.list` (`{"objectType":"deal"}`).
Only active fields with `isFilterable` work: `user` and `select` take `equals`
(or `is_any_of` with one value), `boolean` takes `equals`, `number` takes
`equals`, `not_equals`, `greater_than`, `greater_than_or_equals`, `less_than`
or `less_than_or_equals`. Conditions are ANDed; at most 32 on 5 distinct
fields. Use the bare key, not `cf:<key>`.

```bash
"$SYNATRA_CLI" request --operation deals.list --env "$SYNATRA_WORKSPACE" --input '{"customFieldFilters":[{"fieldKey":"approver","operator":"equals","value":"USER-ID"}]}' --json
```

The count is unknown (`totalCount: -1`); follow `nextCursor` while `hasMore` is
true. An unknown or non-filterable field is a 400 naming the cause, never an
empty list.

## Deal line items

Line items are the priced rows on a deal. They are what a quote snapshots, so
edit them on the deal before creating a quote rather than after.

- Read the current lines before any line write; the response carries each line's
  server-computed `totalPrice`, so never calculate a total yourself.
- Link a catalogue product with `productId` when one exists (resolve it with
  `synatra-products`); use a bare `name` only for a genuinely ad-hoc line.
- Omit `currency` unless the user named one — the workspace currency is used.
- `displayOrder` is server-owned and is not settable through these operations.

```bash
"$SYNATRA_CLI" request --operation deals.line_items.list --env "$SYNATRA_WORKSPACE" --input '{"dealId":"DEAL-ID"}' --json
"$SYNATRA_CLI" request --operation deals.line_items.create --env "$SYNATRA_WORKSPACE" --input '{"dealId":"DEAL-ID","productId":"PRODUCT-ID","name":"Annual licence","quantity":5,"unitPrice":200}' --confirm deals.line_items.create --json
"$SYNATRA_CLI" request --operation deals.line_items.update --env "$SYNATRA_WORKSPACE" --input '{"dealId":"DEAL-ID","lineItemId":"LINE-ID","quantity":3}' --confirm deals.line_items.update --json
"$SYNATRA_CLI" request --operation deals.line_items.delete --env "$SYNATRA_WORKSPACE" --input '{"dealId":"DEAL-ID","lineItemId":"LINE-ID"}' --confirm deals.line_items.delete --json
```

Use tenant-aware or user-aware formatting for dates, times, numbers, percentages, and currencies. In normal responses, prefer the deal title and related company/contact names; include canonical IDs only when they disambiguate records or aid troubleshooting.

## Change history

To answer who changed a field on a deal and when, use `change_history.record.list` with `objectType: "deal"` and the record's id as `entityId` (MCP `change_history_record_list`). The `synatra-capabilities` skill describes the filters and paging.
