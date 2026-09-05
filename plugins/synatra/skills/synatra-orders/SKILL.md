---
name: synatra-orders
description: "Read Synatra sales orders and invoices and edit the line items of DRAFT ones through synatra-cli. Use when a user wants to inspect an order or invoice, or add, change, or remove a line on one that is still a draft. This skill never creates, sends, voids, or syncs an order or invoice."
---

# Synatra Orders and Invoices

## Canonical capabilities

<!-- synatra-capability-source -->

At the beginning of every task, canonicalize this skill directory with `pwd -P`, resolve the first existing preflight file from `../shared/synatra-preflight.md` (repository layout) or `../.shared/synatra-preflight.md` (installed plugin layout), and follow it completely before using local workspace state or making an API request. The preflight resolves and exports `SYNATRA_CLI`.

Before any line write, show the exact workspace and payload, obtain explicit user approval, and only then add `--confirm yes`. A credential grant or server approval policy never substitutes for that approval.

Run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-orders --json` before treating operation support, required permissions, ownership, or transport maturity as factual. Do not maintain a separate endpoint inventory in this skill.

Read [references/operations.generated.md](references/operations.generated.md) when selecting an exact operation or constructing a canonical CLI request.

## Scope

- Read one order with `orders.get` or one invoice with `invoices.get`, each by canonical Synatra ID. Both responses carry the record's line items.
- Add, change, or remove a line on a **draft** order or invoice.
- This skill does **not** create an order or an invoice. Those are minted by deal or quote conversion and by ERP sync, and creating one is not exposed here.
- This skill does **not** change status, send, void, record a payment, reorder lines, or push anything to Xero, Unleashed, or any other provider. If the user asks for one of those, say so plainly instead of approximating it with a line edit.
- There is no list operation for orders or invoices. When the user has no canonical ID, resolve the record from its deal or company using `synatra-deals` and `synatra-companies`, or ask. Do not guess an ID.

## Draft-only is a hard server rule

Every line write refuses unless the record is still in `draft` — `orderStatus` for an order, `invoiceStatus` for an invoice. Read the record first and check that field. If it is not a draft, stop and tell the user the record is past draft and the line cannot be edited; do not attempt the write to "see what happens", and do not propose a status change to make the edit possible.

Two further server rules you should surface rather than discover:

- A record can hold at most **200 line items**. An add beyond that is refused.
- Only **quantity** is editable on an existing line. Unit price, discount, and tax stay as they were snapshotted. To change money on a line, remove it and add a replacement — and say that is what you are doing.

## Invoice lines can move a budget

An invoice line generated from a budget carries `budgetId` in the read response. Changing its quantity or removing it moves that budget's invoiced total by the same amount, net of tax, in the same transaction. Before an approval on a line with a `budgetId`, name the budget link and say the budget's invoiced total will move; do not present it as a local edit to one invoice.

## Required workflow

1. Select the exact workspace and inspect the live `synatra-orders` capabilities.
2. Resolve the canonical order or invoice ID. Never substitute a provider identifier, an order/invoice *number*, or an ID belonging to the other record type.
3. Read the record with `orders.get` / `invoices.get`. Confirm it is a draft, note its currency, its current totals, and the exact line you intend to touch by its line item ID.
4. Build the smallest change that expresses the request. Never invent a quantity, unit price, tax rate, product, or tax profile. Use canonical Synatra product IDs only.
5. Show the workspace, record, its draft status, the before/after line, the budget link if the line has one, and the expected consequence: the server recomputes subtotal, tax, and total. Ask for explicit approval immediately before the write.
6. Execute with `--confirm yes`. Preserve and surface any approval challenge instead of retrying around it.
7. Re-read the record and verify the line and the recomputed totals. Report them in tenant-aware formatting. State any mismatch or partial outcome plainly; do not claim success from `ok: false`.

## Canonical execution

Use `"$SYNATRA_CLI" request --operation <operation-key> --env "$SYNATRA_WORKSPACE" --input '<json>' --json`. Put path parameters at the top level and take the complete current input contract from the generated reference.

```bash
"$SYNATRA_CLI" request --operation orders.get --env "$SYNATRA_WORKSPACE" --input '{"orderId":"ORDER-ID"}' --json
"$SYNATRA_CLI" request --operation orders.line_items.create --env "$SYNATRA_WORKSPACE" --input '{"orderId":"ORDER-ID","description":"Installation","quantity":2,"unitPrice":150}' --confirm yes --json
"$SYNATRA_CLI" request --operation orders.line_items.update --env "$SYNATRA_WORKSPACE" --input '{"orderId":"ORDER-ID","lineItemId":"LINE-ID","quantity":3}' --confirm yes --json
"$SYNATRA_CLI" request --operation orders.line_items.delete --env "$SYNATRA_WORKSPACE" --input '{"orderId":"ORDER-ID","lineItemId":"LINE-ID"}' --confirm yes --json
"$SYNATRA_CLI" request --operation invoices.get --env "$SYNATRA_WORKSPACE" --input '{"invoiceId":"INVOICE-ID"}' --json
"$SYNATRA_CLI" request --operation invoices.line_items.create --env "$SYNATRA_WORKSPACE" --input '{"invoiceId":"INVOICE-ID","description":"Support hours","quantity":4,"unitPrice":95}' --confirm yes --json
"$SYNATRA_CLI" request --operation invoices.line_items.update --env "$SYNATRA_WORKSPACE" --input '{"invoiceId":"INVOICE-ID","lineItemId":"LINE-ID","quantity":6}' --confirm yes --json
"$SYNATRA_CLI" request --operation invoices.line_items.delete --env "$SYNATRA_WORKSPACE" --input '{"invoiceId":"INVOICE-ID","lineItemId":"LINE-ID"}' --confirm yes --json
```

## Reporting

Report currency and money in tenant-aware formatting, never a hard-coded locale or symbol. Report IDs as IDs; this surface returns no links. When a read is refused for permission or scope reasons, say the record is not visible to this credential rather than that it does not exist.
