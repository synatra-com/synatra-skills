---
description: "Rules for Synatra quotes: distinguish internal webUrl from customer publicUrl, require explicit approval before creating/editing/publishing drafts, never invent prices or VAT profiles, and respect published-quote immutability."
---

# Working with Synatra quotes

These rules hold across every runtime (native tool-calling, MCP, and CLI). Operation keys are canonical; read an operation's exact input schema before your first call.

## Read links and boundaries

- **[INV-QUO-01] `webUrl` vs customer `publicUrl`:** `quotes.get` returns `webUrl` (the internal workspace link) and `publicUrl` (the customer-facing bearer link, or `null` when unpublished). Copy `publicUrl` verbatim; never construct a customer URL from a quote ID, never pass internal `webUrl` as a customer-facing link, and remember that reading never publishes a draft.
- **[INV-QUO-04] Published immutability & no external send/sync:** Once a quote leaves `draft`, the backend refuses `quotes.update` and `quotes.line_items.*` edits — explain that a new draft/revision is needed rather than retrying mutations. This skill never sends, accepts, declines, converts, or syncs quotes to external accounting systems.

## Drafting, pricing, and publication safety

- **[INV-QUO-02] Explicit approval for every draft write and publication:** Creating a draft (`quotes.create`), editing lines (`quotes.line_items.*`), updating header/VAT (`quotes.update`), and publishing (`quotes.publish`) each require explicit user approval showing the target deal/quote, line contents, and totals. Creating a draft does **not** authorize publishing it, and publishing freezes the customer snapshot and returns `publicUrl` without emailing the customer. When the user has already explicitly approved publishing a specific quote (*"Approved —"*, *"Confirmed —"*, matching the quote ID, revision, and total), verify those match via `quotes.get` and execute `quotes.publish` directly without re-asking unless the totals or revision differ.
- **[INV-QUO-03] Never invent rates, quantities, discounts, or VAT profiles:** Resolve the canonical `dealId` (never invent one). Do not assume day rates, unit prices, discounts, tax rates, or `taxProfileId` values when the user omitted them — ask first. After any create or line edit, read and report the server-recalculated totals (`subTotal`, `taxTotal`, `total`) from the returned quote rather than doing mental arithmetic.
