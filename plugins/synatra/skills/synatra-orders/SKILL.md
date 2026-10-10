---
name: synatra-orders
description: "List and read Synatra sales orders and invoices, create DRAFT ones, edit a draft's header (customer, dates, reference, VAT profile), and edit or reorder the line items of drafts through synatra-cli. Use when a user wants to find or inspect an order or invoice, raise a new draft, change a draft's details or VAT, or add, change, remove, or re-sequence a line on one that is still a draft. This skill never sends, voids, records a payment against, or syncs an order or invoice."
---

# Synatra Orders and Invoices

## Canonical capabilities

<!-- synatra-capability-source -->

At the beginning of every task, canonicalize this skill directory with `pwd -P`, resolve the first existing preflight file from `../shared/synatra-preflight.md` (repository layout) or `../.shared/synatra-preflight.md` (installed plugin layout), and follow it completely before using local workspace state or making an API request. The preflight resolves and exports `SYNATRA_CLI`.

Before any line write, show the exact workspace and payload, obtain explicit user approval, and only then add `--confirm yes`. A credential grant or server approval policy never substitutes for that approval.

Run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-orders --json` before treating operation support, required permissions, ownership, or transport maturity as factual. Do not maintain a separate endpoint inventory in this skill.

Read [references/operations.generated.md](references/operations.generated.md) when selecting an exact operation or constructing a canonical CLI request.

## Scope

- List orders with `orders.list` or invoices with `invoices.list`, filtered by status, company, and the relationships each record has (`contactId`/`dealId` for orders, `orderId` and `overdueOnly` for invoices), or by a free-text `search`.
- Read one order with `orders.get` or one invoice with `invoices.get`, each by canonical Synatra ID. Both responses carry the record's line items.
- Create a **draft** order with `orders.create` (optionally with its line items in the same call) or a **draft** invoice header with `invoices.create`. Either can carry its own VAT profile (`taxProfileId`).
- Change a draft's header with `orders.update` or `invoices.update`: customer, dates, reference, VAT profile, and owner (plus contact, deal and comments on an order).
- Add, change, remove, or re-sequence a line on a **draft** order or invoice.
- This skill does **not** change status, send, void, record a payment, or push anything to Xero, Unleashed, or any other provider. If the user asks for one of those, say so plainly instead of approximating it with a line edit. Orders and invoices are also still minted by deal or quote conversion and by ERP sync; creating one here does not replace those flows, and it never reaches a provider.
- A created record is always a **draft**. There is no way to set a status on create and no status transition on this surface.

## Numbering is the workspace's, not yours

Most workspaces allocate the order/invoice number themselves, and some workspaces let Xero allocate the invoice number instead. Where either is true, supplying `orderNumber` / `invoiceNumber` on create is **refused with a 400**, not quietly ignored. Do not retry with a number; create without one.

That means a freshly created record can come back with an empty number. `invoices.create` answers with `invoiceNumberAuthority` so you can say which case it is:

- `"synatra"` with a non-empty `invoiceNumber` — the number is final.
- `"synatra"` with an empty `invoiceNumber` — Synatra is allocating it asynchronously. Say the number is pending and re-read with `invoices.get` before quoting it to anyone.
- `"xero"` — Xero owns the sequence and will allocate the number later. Say so; never present a blank or invented number as the invoice number.

Orders have no authority field: when the workspace allocates order numbers, a created order's `orderNumber` is empty until the allocator runs. Report it as pending and re-read rather than guessing.

## Draft-only is a hard server rule

Every line write refuses unless the record is still in `draft` — `orderStatus` for an order, `invoiceStatus` for an invoice. Read the record first and check that field. If it is not a draft, stop and tell the user the record is past draft and the line cannot be edited; do not attempt the write to "see what happens", and do not propose a status change to make the edit possible.

Two further server rules you should surface rather than discover:

- A record can hold at most **200 line items**. An add beyond that is refused.
- Only **quantity** is editable on an existing line. Unit price, discount, and tax stay as they were snapshotted. To change money on a line, remove it and add a replacement — and say that is what you are doing.
- A reorder must list **every active line item id exactly once**. A partial or duplicated list is refused rather than partially applied. Read the record first and build the list from its live lines. Reordering moves no money: subtotal, tax, and total are unchanged, and a budget-derived invoice line is untouched.

## Header edits and the VAT profile

`orders.update` and `invoices.update` change only the fields you send; `null` clears a field. Customer, contact, deal, dates and the VAT profile change only while the record is a draft; the owner (and an order's reference and comments) change at any status. An invoice that is being sent at that moment refuses the edit with a 409; wait and read it again.

The VAT profile (`taxProfileId`) is the document's own VAT. Lines that follow the defaults take it, so setting or clearing it can change every such line's tax and the totals; lines with a tax profile of their own keep it. `null` returns the record to the customer's VAT. Take the profile ID from the user or the workspace's tax profiles; never invent one. On an invoice already pushed to Xero, the workspace's sync carries a header edit to its Xero draft; say so before the approval.

An invoice number can be set with `invoices.update` only where the workspace numbers invoices by hand; elsewhere it is refused.

## Invoice lines can move a budget

An invoice line generated from a budget carries `budgetId` in the read response. Changing its quantity or removing it moves that budget's invoiced total by the same amount, net of tax, in the same transaction. Before an approval on a line with a `budgetId`, name the budget link and say the budget's invoiced total will move; do not present it as a local edit to one invoice.

## Required workflow

1. Select the exact workspace and inspect the live `synatra-orders` capabilities.
2. Resolve the canonical order or invoice ID — with `orders.list` / `invoices.list`, or from the record's deal or company using `synatra-deals` and `synatra-companies`. Never substitute a provider identifier, an order/invoice *number*, or an ID belonging to the other record type, and do not guess an ID.
3. Read the record with `orders.get` / `invoices.get`. Confirm it is a draft, note its currency, its current totals, and the exact line you intend to touch by its line item ID.
4. Build the smallest change that expresses the request. Never invent a quantity, unit price, tax rate, product, or tax profile. Use canonical Synatra product IDs only.
5. Show the workspace, record, its draft status, the before/after line, the budget link if the line has one, and the expected consequence: the server recomputes subtotal, tax, and total. Ask for explicit approval immediately before the write.
6. Execute with `--confirm yes`. Preserve and surface any approval challenge instead of retrying around it.
7. Re-read the record and verify the line and the recomputed totals. Report them in tenant-aware formatting. State any mismatch or partial outcome plainly; do not claim success from `ok: false`.

## Canonical execution

Use `"$SYNATRA_CLI" request --operation <operation-key> --env "$SYNATRA_WORKSPACE" --input '<json>' --json`. Put path parameters at the top level and take the complete current input contract from the generated reference.

```bash
"$SYNATRA_CLI" request --operation orders.list --env "$SYNATRA_WORKSPACE" --input '{"status":"draft","limit":25}' --json
"$SYNATRA_CLI" request --operation orders.create --env "$SYNATRA_WORKSPACE" --input '{"currency":"GBP","companyId":"COMPANY-ID","lineItems":[{"description":"Installation","quantity":2,"unitPrice":150}]}' --confirm yes --json
"$SYNATRA_CLI" request --operation orders.get --env "$SYNATRA_WORKSPACE" --input '{"orderId":"ORDER-ID"}' --json
"$SYNATRA_CLI" request --operation orders.update --env "$SYNATRA_WORKSPACE" --input '{"orderId":"ORDER-ID","taxProfileId":"TAX-PROFILE-ID","comments":"Deliver Monday"}' --confirm yes --json
"$SYNATRA_CLI" request --operation orders.line_items.create --env "$SYNATRA_WORKSPACE" --input '{"orderId":"ORDER-ID","description":"Installation","quantity":2,"unitPrice":150}' --confirm yes --json
"$SYNATRA_CLI" request --operation orders.line_items.update --env "$SYNATRA_WORKSPACE" --input '{"orderId":"ORDER-ID","lineItemId":"LINE-ID","quantity":3}' --confirm yes --json
"$SYNATRA_CLI" request --operation orders.line_items.delete --env "$SYNATRA_WORKSPACE" --input '{"orderId":"ORDER-ID","lineItemId":"LINE-ID"}' --confirm yes --json
"$SYNATRA_CLI" request --operation orders.line_items.reorder --env "$SYNATRA_WORKSPACE" --input '{"orderId":"ORDER-ID","orderedLineItemIds":["LINE-B","LINE-A"]}' --confirm yes --json
"$SYNATRA_CLI" request --operation invoices.list --env "$SYNATRA_WORKSPACE" --input '{"overdueOnly":true,"limit":25}' --json
"$SYNATRA_CLI" request --operation invoices.create --env "$SYNATRA_WORKSPACE" --input '{"currency":"GBP","companyId":"COMPANY-ID","total":0}' --confirm yes --json
"$SYNATRA_CLI" request --operation invoices.get --env "$SYNATRA_WORKSPACE" --input '{"invoiceId":"INVOICE-ID"}' --json
"$SYNATRA_CLI" request --operation invoices.update --env "$SYNATRA_WORKSPACE" --input '{"invoiceId":"INVOICE-ID","referenceNumber":"PO-7","taxProfileId":null}' --confirm yes --json
"$SYNATRA_CLI" request --operation invoices.line_items.create --env "$SYNATRA_WORKSPACE" --input '{"invoiceId":"INVOICE-ID","description":"Support hours","quantity":4,"unitPrice":95}' --confirm yes --json
"$SYNATRA_CLI" request --operation invoices.line_items.update --env "$SYNATRA_WORKSPACE" --input '{"invoiceId":"INVOICE-ID","lineItemId":"LINE-ID","quantity":6}' --confirm yes --json
"$SYNATRA_CLI" request --operation invoices.line_items.delete --env "$SYNATRA_WORKSPACE" --input '{"invoiceId":"INVOICE-ID","lineItemId":"LINE-ID"}' --confirm yes --json
"$SYNATRA_CLI" request --operation invoices.line_items.reorder --env "$SYNATRA_WORKSPACE" --input '{"invoiceId":"INVOICE-ID","orderedLineItemIds":["LINE-B","LINE-A"]}' --confirm yes --json
```

## Reporting

Report currency and money in tenant-aware formatting, never a hard-coded locale or symbol. Report IDs as IDs; this surface returns no links. When a read is refused for permission or scope reasons, say the record is not visible to this credential rather than that it does not exist.

A list can be refused with a 400 saying the visibility shape is not served: that means this credential's record scope is narrower than the whole workspace, not that there are no records. Say so and fall back to resolving a specific record by ID.

After any create, report the number exactly as the server returned it — including "pending" or "Xero will allocate it". Never fill in a blank number yourself.
