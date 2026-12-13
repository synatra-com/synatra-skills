---
name: synatra-quotes
description: "Read Synatra quotes and their customer-facing links, prepare or edit drafts, or publish an explicitly approved draft quote. Use for commercial quotations, not quoted text. This skill does not send, accept, or sync quotes."
---

# Synatra Quotes

## Canonical capabilities

<!-- synatra-capability-source -->

At the beginning of every task, canonicalize this skill directory with `pwd -P`, resolve the first existing preflight file from `../shared/synatra-preflight.md` (repository layout) or `../.shared/synatra-preflight.md` (installed plugin layout), and follow it completely before using local workspace state or making an API request. The preflight resolves and exports `SYNATRA_CLI`.

Before creating or publishing a quote, show the exact workspace and payload (for publishing, the quote number, revision and totals), obtain explicit user approval, and only then add `--confirm yes`. A credential grant or server approval policy never substitutes for that approval.

Run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-quotes --json` before treating operation support, required permissions, ownership, or transport maturity as factual. Do not maintain a separate endpoint inventory in this skill.

Read [references/operations.generated.md](references/operations.generated.md) when selecting an exact operation or constructing a canonical CLI request.

## A quote request authorizes quote work only

A request to read, prepare, draft, edit or publish a quote never authorizes a write to another record. Do not create or update a company, contact or deal, add or change deal line items, move a deal stage, or create an order, purchase order or invoice as a step towards a quote. Use `synatra-deals` and `synatra-companies` in read mode to resolve what the quote needs. If the deal or company is missing, ambiguous, or its lines are wrong, stop and tell the user what is missing; make that change only after the user approves that specific write, through the owning skill. The CLI refuses those writes unless the confirmation names the operation.

## Scope

- Read a quote with `quotes.get` when the user supplies or resolves a canonical quote ID. Its `webUrl` is the internal workspace link; `publicUrl` is the customer-facing bearer link, or `null` when no usable publication exists. Copy the returned `publicUrl` exactly; never construct one from a quote ID or use `webUrl` as a customer link. Reading never publishes.
- Create only a draft quote tied to an existing canonical deal with `quotes.create`, optionally on its own VAT profile (`taxProfileId`).
- Change a draft quote's expiry, terms, customer message, internal notes, reference, contact or VAT profile with `quotes.update`.
- Edit the lines of a quote that is still a `draft` with `quotes.line_items.create`, `quotes.line_items.update`, and `quotes.line_items.delete`. The backend refuses any line edit on a quote that has left `draft`.
- Publish an explicitly approved draft with `quotes.publish`. Publication freezes its customer snapshot and returns the quote and `publicUrl`; it does not send email.
- Never send, accept, decline, convert, or sync a quote, and never trigger an external accounting or commerce integration. Creating a draft does not authorise publication; publication does not authorise sending.

## Required workflow

1. Select the exact workspace and inspect the live `synatra-quotes` capabilities.
2. For creation, use `synatra-deals` to resolve the deal unambiguously and read its current authoritative state. Do not invent or substitute a deal ID, and do not create or edit the deal or its company to make the quote possible.
3. Choose one line source from the user's instructions:
   - `deal_snapshot` copies the deal's current line items into the new draft at execution time. If the available deal response does not expose its lines, say that plainly and do not invent or preview line contents.
   - `explicit` supplies 1–100 line snapshots. Each line needs a product name, quantity, and unit price; optional product IDs must be canonical Synatra IDs. Preserve the user's currency and numerical intent, and do not invent prices, quantities, discounts, tax rates, or terms.
4. Show the workspace, resolved deal, line source, any explicit line contents, validity, terms, customer message, internal notes, and expected consequence: a new editable draft only. For `deal_snapshot`, state that the current canonical deal lines will be copied. Ask for explicit approval immediately before the create request.
5. After approval, execute the canonical `quotes.create` request with `--confirm yes`. Preserve and surface any approval challenge instead of retrying around it.
6. Re-read the returned quote with `quotes.get`. Verify that it is `draft`, is linked to the intended deal, has the intended line snapshots, and that its server-computed totals match the returned lines.
7. Report the verified draft number/status and totals in tenant-aware formatting. State any mismatch or partial outcome plainly; do not claim success from `ok: false`.

## Canonical execution

Use `"$SYNATRA_CLI" request --operation <operation-key> --env "$SYNATRA_WORKSPACE" --input '<json>' --json`. Put path parameters at the top level and take the complete current input contract from the generated reference.

```bash
"$SYNATRA_CLI" request --operation quotes.get --env "$SYNATRA_WORKSPACE" --input '{"quoteId":"QUOTE-ID"}' --json
"$SYNATRA_CLI" request --operation quotes.create --env "$SYNATRA_WORKSPACE" --input '{"dealId":"DEAL-ID","lineSource":"deal_snapshot"}' --confirm yes --json
```

## Editing draft quote lines

Each line write requires the same explicit user approval as creation, and each one returns the whole quote with its recalculated totals — read those totals back rather than computing your own. Line IDs come from the `lines` array of `quotes.get`; never invent one.

### Add a line — `quotes.line_items.create`

Adds one line to a draft quote. `productName` is optional only when `productId` names a canonical Synatra product; otherwise supply it.

```bash
"$SYNATRA_CLI" request --operation quotes.line_items.create --env "$SYNATRA_WORKSPACE" --input '{"quoteId":"QUOTE-ID","productName":"Consulting","quantity":2,"unitPrice":100}' --confirm yes --json
```

### Update a line — `quotes.line_items.update`

Patches one line. Omit a field to leave it unchanged; send `null` to clear a nullable field. At least one documented field is required.

```bash
"$SYNATRA_CLI" request --operation quotes.line_items.update --env "$SYNATRA_WORKSPACE" --input '{"quoteId":"QUOTE-ID","lineItemId":"LINE-ID","quantity":3}' --confirm yes --json
```

### Delete a line — `quotes.line_items.delete`

Removes one line and renumbers the remaining lines contiguously. This is destructive and cannot be undone; confirm the exact line with the user first.

```bash
"$SYNATRA_CLI" request --operation quotes.line_items.delete --env "$SYNATRA_WORKSPACE" --input '{"quoteId":"QUOTE-ID","lineItemId":"LINE-ID"}' --confirm yes --json
```

## Editing a draft quote's details — `quotes.update`

Changes only the fields you send; `null` clears a field. The backend refuses it once the quote has left `draft`. The VAT profile (`taxProfileId`) is the quote's own VAT: lines that follow the defaults take it, so changing it can change their tax and the totals, while a line with a tax profile of its own keeps it. `null` returns the quote to the customer's VAT. Never invent a profile ID. It needs the same explicit approval as a line edit and returns the whole recalculated quote.

```bash
"$SYNATRA_CLI" request --operation quotes.update --env "$SYNATRA_WORKSPACE" --input '{"quoteId":"QUOTE-ID","taxProfileId":"TAX-PROFILE-ID","termsText":"Net 30"}' --confirm yes --json
```

## Publishing and retrieving the customer link

For an existing link, call `quotes.get` and read `publicUrl`. No write or publication approval is needed for that read. A draft, revoked/expired publication or quote without a usable publication returns `null`; report that no usable link is available. A published status alone does not prove a link exists. Do not publish to repair a missing link unless the user explicitly asks and approves publication.

For publication, read the exact quote first, verify it is a draft, show its workspace, number, revision, lines and totals, and explain that publication freezes the offer for customer access. Obtain explicit approval immediately before executing:

```bash
"$SYNATRA_CLI" request --operation quotes.publish --env "$SYNATRA_WORKSPACE" --input '{"quoteId":"QUOTE-ID"}' --confirm yes --json
```

The operation accepts only `quoteId`, with no HTTP body. It uses the editor's draft-only lifecycle: repeating publication fails without creating a revision or rotating the existing link. Use `quotes.get` to retrieve an already published link. Unpublishing and revision creation remain outside this skill; never use them to work around a refusal.

Preserve any server approval challenge and wait for approval rather than retrying around it. Re-read with `quotes.get` after success and verify the published status, unchanged revision and returned customer URL. After an interrupted request, read first to establish whether publication succeeded; do not blindly repeat the write. A separate email draft/send workflow requires its own authorisation.
