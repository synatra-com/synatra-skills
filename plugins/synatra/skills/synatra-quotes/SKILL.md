---
name: synatra-quotes
description: "List and read Synatra quotes, check quote-to-invoice attachment, get customer links, edit drafts, revise a published quote, or publish an approved draft. Commercial quotations only; never sends, accepts, or syncs."
---

# Synatra Quotes

## Canonical capabilities

<!-- synatra-capability-source -->

Follow the shared preflight once per task (`../shared/synatra-preflight.md` or installed `../.shared/synatra-preflight.md`, relative to the real skill directory). Prefer connected MCP. Use the live tool schema (compact: `synatra_search`) and skip CLI setup and discovery.

Before creating, revising or publishing a quote, show the exact workspace and payload (for publishing, the quote number, revision and totals), obtain explicit user approval, and only then add `--confirm yes`. A credential grant or server approval policy never substitutes for that approval.

For CLI access, run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-quotes --json` once during preflight.

Read [references/operations.generated.md](references/operations.generated.md) for CLI operations and request shapes.

## A quote request authorizes quote work only

A request to read, prepare, draft, edit or publish a quote never authorizes a write to another record. Do not create or update a company, contact or deal, add or change deal line items, move a deal stage, or create an order, purchase order or invoice as a step towards a quote. Use `synatra-deals` and `synatra-companies` in read mode to resolve what the quote needs. If the deal or company is missing, ambiguous, or its lines are wrong, stop and tell the user what is missing; make that change only after the user approves that specific write, through the owning skill. The CLI refuses those writes unless the confirmation names the operation.

## Scope

- List workspace quotes with `quotes.list` (most recently updated first), including quote number, customer, linked deal, status, dates, currency, total, internal `webUrl`, and authoritative linked invoices (direct or through the quote's resulting order). See **Listing quotes and checking invoice attachment** below for filter, pagination, and visibility rules.
- Read a quote with `quotes.get` when the user supplies or resolves a canonical quote ID. Its `webUrl` is the internal workspace link; `publicUrl` is the customer-facing bearer link, or `null` when no usable publication exists. Copy the returned `publicUrl` exactly; never construct one from a quote ID or use `webUrl` as a customer link. Reading never publishes.
- Create only a draft quote tied to an existing canonical deal with `quotes.create`, optionally choosing its VAT profile (`taxProfileId`), terms source (`termsSource`: `text`, `notebook`, or `pdf` with `termsText` or `termsContentItemId`), and cover letter template (`letterTemplateContentItemId` or `skipDefaultLetter`).
- Change a draft quote's expiry, terms (`termsText`, `termsSource`, `termsContentItemId`), cover letter link (`letterContentItemId`), customer message, internal notes, reference, contact or VAT profile with `quotes.update`.
- Create, refresh merge fields on, or unlink a draft quote's Notebook cover letter with `quotes.letter.create`, `quotes.letter.refresh_merge_fields`, and `quotes.letter.unlink`. Edit the cover letter page body via `synatra-notebook` (`notebook.markdown.*`), and manage reusable `quote_letter` / `quote_terms` templates via `synatra-notebook` (`notebook.templates.*`).
- Discover supported `{{...}}` merge fields (including active company custom fields) with `quotes.merge_fields.list`, and run pre-publish checks with `quotes.validate_publish`.
- Edit the lines of a quote that is still a `draft` with `quotes.line_items.create`, `quotes.line_items.update`, and `quotes.line_items.delete`. The backend refuses any line edit on a quote that has left `draft`; to change one, create a revision first (see **Revising a quote that has left draft**).
- Create a new draft revision of a quote that has left `draft` with `quotes.revisions.create`, as the editor's **New revision** does.
- Publish an explicitly approved draft with `quotes.publish`. Publication freezes its customer snapshot (including cover letter and terms) and returns the quote and `publicUrl`; it does not send email.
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

## Listing quotes and checking invoice attachment

Use `quotes.list` directly to answer questions such as "which quotes do not have an invoice attached?". Never fetch quotes and invoices separately to guess matches by customer name or total.

- **Filter on the server:** pass `hasInvoice` (`false` for quotes without an active linked invoice, `true` for quotes with one) alongside optional `status`, `createdAfter`, and `createdBefore` (`YYYY-MM-DD`, inclusive UTC dates). Over HTTP/MCP query strings `hasInvoice` is `"false"`/`"true"`; in CLI JSON `--input` pass boolean `false`/`true`.
- **Paginate to completion:** `limit` is 1–100 (default 25). When the user asks for a complete list, follow `nextCursor` until `hasMore` is `false` before summarising.
- **How invoice statuses count:** links are followed through explicit quote-to-invoice and quote-to-order-to-invoice relationships (`linkSource` is `"quote"` or `"order"`). `draft` invoices count as attached; `void` and soft-deleted invoices do not. Non-deleted `void` invoices still appear in `invoices` on a matching `hasInvoice=false` quote so you can explain why it matched.
- **Access and visibility (`invoiceVisibility` and `hasActiveInvoice`):**
  - `hasInvoice` filtering requires finance access, invoice and order read permissions, and all-records read scope on both invoices and orders. If the call returns `403`, report that the current credential lacks workspace-wide invoice and order visibility to prove quotes are uninvoiced; do not fall back to manual name/amount matching.
  - When listing without `hasInvoice`, check top-level `invoiceVisibility`: `"all"` means workspace-wide invoice/order visibility; `"scoped"` means partial visibility (`hasActiveInvoice` is `null` and `invoices: []` does not prove no invoice exists); `"none"` means no invoice access (`invoices` is `null`).
  - Even when `invoiceVisibility` is `"all"`, an individual row can return `hasActiveInvoice: null` if linked-order/invoice hydration hit its scan cap without finding an active invoice; report that row as unknown rather than uninvoiced.
- **Refusals are not empty lists:** a `400` that says the workspace has too many merged customers means Synatra cannot give a complete list; report that and do not retry or match by hand. A `503` (`RECORDS_COPY_NOT_READY`) means the list is being prepared; retry after a minute.

## Canonical execution

Use `"$SYNATRA_CLI" request --operation <operation-key> --env "$SYNATRA_WORKSPACE" --input '<json>' --json`. Put path parameters at the top level and take the complete current input contract from the generated reference.

```bash
"$SYNATRA_CLI" request --operation quotes.list --env "$SYNATRA_WORKSPACE" --input '{"hasInvoice":false,"limit":25}' --json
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

## Editing a draft quote's details: `quotes.update`

Changes only the fields you send; `null` clears a field. The backend refuses it once the quote has left `draft`. The VAT profile (`taxProfileId`) is the quote's own VAT: lines that follow the defaults take it, so changing it can change their tax and the totals, while a line with a tax profile of its own keeps it. `null` returns the quote to the customer's VAT. Never invent a profile ID. It needs the same explicit approval as a line edit and returns the whole recalculated quote.

```bash
"$SYNATRA_CLI" request --operation quotes.update --env "$SYNATRA_WORKSPACE" --input '{"quoteId":"QUOTE-ID","taxProfileId":"TAX-PROFILE-ID","termsText":"Net 30"}' --confirm yes --json
```

## Cover letters, terms and merge fields

- **Discover merge fields (`quotes.merge_fields.list`):** returns the grouped `{{...}}` token catalogue for cover letters and Notebook terms, including active mergeable company custom fields (`{{company.custom.<fieldKey>}}`).
- **Terms modes (`termsSource`):** set `termsSource` to `"text"` (plain text via `termsText`), `"notebook"` (linked Notebook page or `quote_terms` template via `termsContentItemId`), or `"pdf"` (workspace default PDF uploaded in Settings -> Quotes). Binary PDF uploads stay in the web app; `quotes.get` returns read-only `termsPdfAsset` metadata. Setting `termsSource: "pdf"` fails if no workspace default PDF is uploaded.
- **Create a cover letter (`quotes.letter.create`):** creates a cover letter Notebook page inside the deal's Notebook home and links it to the draft quote. Pass `templateContentItemId` (clone a template) OR `markdown` (author directly with `{{...}}` merge tokens), or omit both for a blank page; never pass both together. Merge fields resolve immediately. Pass a stable `requestId` for safe retries. Edit the returned `contentItemId` afterwards with `synatra-notebook` (`notebook.markdown.*`). Refuses if the workspace has `coverLettersEnabled: false` in Quote Settings or if the quote already has a linked cover letter.
- **Refresh merge fields (`quotes.letter.refresh_merge_fields`):** re-resolves remaining `{{...}}` tokens in the linked cover letter against current quote, deal, company, contact, and sender values.
- **Unlink a cover letter (`quotes.letter.unlink`):** detaches the cover letter from the draft quote without deleting the Notebook page. Pass `clearTemplate: true` to also clear `letterTemplateContentItemId`.
- **Reusable templates:** manage `quote_letter` and `quote_terms` templates via `synatra-notebook` (`notebook.templates.*`), and workspace quote defaults via `synatra-workspace-settings` (`quote_settings.*`).

```bash
"$SYNATRA_CLI" request --operation quotes.merge_fields.list --env "$SYNATRA_WORKSPACE" --input '{}' --json
"$SYNATRA_CLI" request --operation quotes.letter.create --env "$SYNATRA_WORKSPACE" --input '{"quoteId":"QUOTE-ID","templateContentItemId":"TEMPLATE-ID","requestId":"letter-v1"}' --confirm yes --json
"$SYNATRA_CLI" request --operation quotes.letter.refresh_merge_fields --env "$SYNATRA_WORKSPACE" --input '{"quoteId":"QUOTE-ID"}' --confirm yes --json
"$SYNATRA_CLI" request --operation quotes.validate_publish --env "$SYNATRA_WORKSPACE" --input '{"quoteId":"QUOTE-ID"}' --json
```

## Publishing and retrieving the customer link

For an existing link, call `quotes.get` and read `publicUrl`. No write or publication approval is needed for that read. A draft, revoked/expired publication or quote without a usable publication returns `null`; report that no usable link is available. A published status alone does not prove a link exists. Do not publish to repair a missing link unless the user explicitly asks and approves publication.

For publication, read the exact quote first, verify it is a draft, and run `quotes.validate_publish` to check blocking errors, unresolved `{{...}}` merge-field tokens, omitted-media warnings, and cover letter / terms summaries. Show the workspace, number, revision, lines, totals, and any validation findings, and explain that publication freezes the offer for customer access. Obtain explicit approval immediately before executing:

```bash
"$SYNATRA_CLI" request --operation quotes.publish --env "$SYNATRA_WORKSPACE" --input '{"quoteId":"QUOTE-ID"}' --confirm yes --json
```

If `quotes.publish` fails with `400 UNRESOLVED_MERGE_FIELDS`, show the exact `unresolvedTokens` to the user and fix the cover letter / terms or call `quotes.letter.refresh_merge_fields`. NEVER pass `allowUnresolvedTokens: true` unless the user has reviewed the exact unresolved tokens and explicitly approved publishing with literal `{{...}}` placeholders left in the customer-facing quote.

`quotes.publish` uses the editor's draft-only lifecycle: repeating publication fails without creating a revision or rotating the existing link. Use `quotes.get` to retrieve an already published link. Unpublishing remains outside this skill. Create a revision only when the user wants to change the offer, never to work around a refusal.

Preserve any server approval challenge and wait for approval rather than retrying around it. Re-read with `quotes.get` after success and verify the published status, unchanged revision and returned customer URL. After an interrupted request, read first to establish whether publication succeeded; do not blindly repeat the write. A separate email draft/send workflow requires its own authorisation.

## Revising a quote that has left draft

Use this flow when the user wants to change a quote that is `published`, `sent`, `viewed`, `declined`, `expired`, `cancelled` or `superseded` (for example a new price after a catalogue change). The backend refuses drafts (edit them directly) and accepted quotes (signed, and possibly already an order). Each step is a separate write and needs its own explicit approval:

1. **Revise.** Read the quote with `quotes.get`. Show its number, revision, status, lines and totals, and explain the consequence: a new draft copy with the next revision number and its own quote number; the customer still sees the old revision and its link. Obtain approval, then run `quotes.revisions.create` with a stable `clientOperationId` so a retry returns the same revision. After an interrupted request, retry with the same key; never retry without it.
2. **Edit.** Use the returned `quote.id` (not the old ID) with `quotes.line_items.*` or `quotes.update`, with approval for each change as above.
3. **Publish.** Follow **Publishing and retrieving the customer link** for the new draft. Before approval, explain that when `previousRevision.supersededOnPublish` is `true`, publishing revokes the old `publicUrl` and marks the old quote `superseded`; the customer then needs the new `publicUrl`.

```bash
"$SYNATRA_CLI" request --operation quotes.revisions.create --env "$SYNATRA_WORKSPACE" --input '{"quoteId":"QUOTE-ID","clientOperationId":"revise-QUOTE-ID-1"}' --confirm yes --json
```

The response has `quote` (the new draft with lines and totals) and `previousRevision` (`id`, `quoteNumber`, `revision`, unchanged `status`, its still-live `publicUrl`, and `supersededOnPublish`). A `409 QUOTE_NOT_REVISABLE` means the quote's status does not allow a revision; report it and stop. A `409 DRAFT_EXISTS` means a draft revision of this quote already exists; its ID is in `details.id`, so read it with `quotes.get` and continue with that draft instead of creating another. Creating or publishing a revision never sends, accepts or syncs the quote.
