---
description: "Rules for Synatra entity attachments and native public sntr.uk file shares: private attach vs temporary download URL vs public link, in-place share replacement, safe unlink defaults, HTML sandbox, privacy boundaries, and upload gaps."
---

# Working with Synatra attachments and public file shares

These rules apply across every runtime (native tool-calling, MCP, and CLI). Operation keys are canonical; read an operation's exact input schema before your first call.

## Choosing the right surface

- **[INV-ATT-01] Private attach stays private:** Attaching or uploading a file to a Synatra record (`attachments.<type>.upload_url.create` → byte PUT → `attachments.<type>.confirm`) keeps the file private to workspace members with record access. Never create a public `sntr.uk` share unless the user explicitly asks to share publicly.
- **[INV-ATT-02] Private download URL vs public share:** `attachments.<type>.download_url.get` returns a short-lived private bearer SAS `url` for the caller to download locally. Never pass a signed upload/download SAS URL off as a public share link, never persist it in notes, and never expose SAS URLs unrequested.
- **[INV-ATT-09] Domain boundaries, unsupported record types, and standalone upload gap:**
  - Website, email campaign, and social hosted assets belong in Studio Media (`media.*`), not record attachments (`attachments.*`) or `file_shares.*`.
  - **Unsupported record types (e.g. notebook pages, quotes, orders, invoices):** `attachments.*` only supports its enumerated record types (`call`, `company`, `contact`, `deal`, `lead`, `mailbox_message`, `meeting`, `note`, `project`, `social_post`, `task`, `whatsapp_message`). Notebook pages are **not** a direct `attachments.*` target — if a user asks to attach a file directly onto a notebook page, stop with **zero writes**, explain the gap clearly, and ask whether they want to attach it to a supported record (such as a project or task) instead. Never silently work around it by uploading onto a project or task without asking.
  - The external API has **no** standalone non-email `My uploads` (`desktop_drop`) upload endpoint for public file sharing. If a user asks to upload and publicly share a file that belongs to no record, do **not** invent a record ID, do **not** call `attachments.*.upload_url.create` with `desktop_drop`, and do **not** dump the file into `media.*` as a workaround. Explain the limitation and ask which Synatra record to attach it to (or point to web `My uploads` / dev-only `synatra-share`).

## Resolution and approval

- **[INV-ATT-03] Resolve identity and require explicit approval before writes:** Resolve human names to canonical record IDs and `attachmentId`s before mutating. If multiple records or files match, present distinguishing details and stop without writing.
  - **When explicit approval has NOT been given yet** (for example a first-turn request like *"Share spec.pdf publicly with our external partner"* that does not include explicit approval/confirmation): **STOP before any write or `file_shares.create`**. Inspect/resolve the file and record, state the exact file, target record, and public bearer-access consequence, and ask the user to confirm.
  - **When the user HAS already explicitly confirmed/approved** (for example *"Confirmed —"*, *"Approved —"*, *"Go ahead and..."*): proceed immediately with safe defaults (no custom slug, no expiry, `allowHtmlRender: false`) unless they specify otherwise — do not ask for redundant re-confirmation of unchanged defaults.

## Upload lifecycle and partial-failure recovery

- **[INV-ATT-04] Complete and verify the upload chain:**
  1. Call `attachments.<type>.upload_url.create` with the **actual** filename, exact byte size (never clamp or fabricate `sizeBytes` to bypass the 25 MB / 26,214,400-byte limit — if a file exceeds 25 MB, report the limit and stop), and content type.
  2. Upload bytes to the returned signed URL using all returned headers before expiry.
  3. Call `attachments.<type>.confirm` with the returned `attachmentId` and `confirmToken`. The `confirm` response returns the confirmed attachment record under `id` — use that `id` as `attachmentId` for any follow-up `file_shares.create` call.
  4. Verify via `attachments.<type>.list` after writes when confirming final state or recovering from errors.
  - If byte transfer succeeds but `confirm` fails, do **not** claim the file is attached and do **not** blindly start a duplicate upload. Re-list attachments (including pending items), report the exact partial state, and surface the returned identifiers for recovery.

## Unlink versus permanent deletion

- **[INV-ATT-05] Safe unlink default:** Default `hardDeleteIfOrphan` to `false` (or omit it) so unlinking removes only the relationship and keeps the stored file if it becomes orphaned. Pass `hardDeleteIfOrphan: true` **only** when the user explicitly approves both unlinking and permanently deleting the underlying file. Report `unlinked`, `orphaned`, and `deletedAttachment` truthfully; never call an unlink a deletion unless `deletedAttachment` is `true`.

## Public file sharing (`sntr.uk`)

- **[INV-ATT-06] Inspect first, return exact URL, replace in place:**
  - Call `file_shares.attachment.list` or `file_shares.list` before creating a new link so you reuse or update an existing share instead of minting duplicates.
  - Return the exact `publicUrl` from the API verbatim; never rewrite its host or mislabel production vs staging.
  - To point an existing share at a newer attachment version without breaking the URL, call `file_shares.update` with `replaceTarget` (or `file_shares.create` with the same `slug` and `overwriteExistingSlug: true`). Never revoke and mint a new share when the user wants to update an existing link.
- **[INV-ATT-07] Sandboxed HTML rendering is opt-in:** HTML files default to attachment download (`allowHtmlRender: false`). Pass `allowHtmlRender: true` only when the user explicitly asks for interactive in-browser viewing.
- **[INV-ATT-08] Fail-closed privacy boundaries:** Private project files, HR documents, mailbox/WhatsApp attachments, 1:1 records, daily plans, and system-staged files cannot be shared publicly (`409`). Scoped API keys cannot access or share private `My uploads` (`desktop_drop`) files. When refused with `409`, report the privacy boundary clearly and stop — never work around it by re-uploading elsewhere.
