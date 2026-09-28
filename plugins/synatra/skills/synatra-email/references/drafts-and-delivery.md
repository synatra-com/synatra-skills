# Drafts and delivery

Read this reference before creating, updating, or sending drafts, or when confirming outbound delivery.

## Draft lifecycle

1. Synatra persists the draft locally and schedules provider sync to Outlook or Gmail Drafts.
2. The helper polls until `syncStatus` is `synced` or `failed`; do not report an optimistic pending state as success.
3. On `MAILBOX_NOT_CONNECTED`, run `mailboxes`, choose an exact returned address, and retry.
4. On success, return the Synatra `appLink` and, when available, `providerDraftId` and `providerWebLink`.
5. On failure, report `syncError`; the local draft remains available for correction and retry.

When the user asks to “draft a reply,” call `draft reply <emailId>`, not `reply`. This creates a reviewable draft and does not send it.

```bash
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" --confirm yes \
  draft reply <emailId> --mailbox you@co.com --body "<p>Thanks for the update…</p>"
```

Draft bodies default to HTML. Plain text without tags is wrapped into `<p>` paragraphs on blank lines (single newlines become `<br>`); text containing common HTML elements is sent as-is. Pass `--body-type html` explicitly for any other markup, and `--body-type text` only for literal plain text.

## Provider support

| Provider | Draft support |
|---|---|
| Microsoft Exchange / Outlook | Supported; drafts sync through Microsoft Graph. |
| Gmail | Supported; drafts appear in Gmail Drafts and can include a direct provider link. |
| IMAP | Not supported. |

## Queued delivery

`emails.send`, `emails.reply`, `emails.forward`, and `emails.draft.send` dispatch asynchronously. A successful `202` with `queued: true` means accepted for delivery, not delivered. If delivery confirmation matters, query the mailbox for the sent item or direct the user to the provider/Synatra UI.
