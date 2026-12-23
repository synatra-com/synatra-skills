# Drafts and delivery

Read this reference before creating, updating, or sending drafts, or when confirming outbound delivery.

## Draft lifecycle

1. Synatra persists the draft locally and schedules provider sync to Outlook or Gmail Drafts.
2. Read the draft again until `syncStatus` is `synced` or `failed` (CLI: the helper polls for you). Do not report an optimistic pending state as success.
3. On `MAILBOX_NOT_CONNECTED`, list the mailboxes, choose an exact returned address, and retry.
4. On success, return the Synatra `appLink` and, when available, `providerDraftId` and `providerWebLink`.
5. On failure, report `syncError`; the local draft remains available for correction and retry.

<!-- mcp:omit -->
When the user asks to “draft a reply,” call `draft reply <emailId>`, not `reply`. This creates a reviewable draft and does not send it.

```bash
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" --confirm yes \
  draft reply <emailId> --mailbox you@co.com --body "<p>Thanks for the update…</p>"
```
<!-- /mcp:omit -->
<!-- mcp:only
When the user asks to “draft a reply”, create a reply draft. Do not call `emails_reply`, which sends.
-->

Draft bodies default to HTML. Plain text without tags is wrapped into `<p>` paragraphs on blank lines (single newlines become `<br>`); text containing common HTML elements is sent as HTML. Set the body type to `html` explicitly for any other markup, and to `text` only for literal plain text (CLI: `--body-type`).

### Paragraph spacing

Synatra uses the Outlook spacing model: paragraphs have no margin, and a blank line is its own paragraph, `<p><br></p>`. The server applies it to every body from every client and the assistant, so drafts look the same as typed drafts in the Synatra editor, Outlook and Gmail:

- Adjacent paragraphs get one blank line between them: `<p>Hi Alice,</p><p>Thanks.</p>` is stored as `<p>Hi Alice,</p><p><br></p><p>Thanks.</p>`.
- Exactly one blank line goes before the signature, however many blank lines the body ends with.
- Use `<br>` inside a paragraph for a line break without a gap (for example a link on the next line).

Write plain `<p>` paragraphs or plain text with blank lines. Do not add spacer paragraphs, `<br><br>` runs or `margin` styles.

## Provider support

| Provider | Draft support |
|---|---|
| Microsoft Exchange / Outlook | Supported; drafts sync through Microsoft Graph. |
| Gmail | Supported; drafts appear in Gmail Drafts and can include a direct provider link. |
| IMAP | Not supported. |

## Queued delivery

`emails.send`, `emails.reply`, `emails.forward`, and `emails.draft.send` dispatch asynchronously. A successful `202` with `queued: true` means accepted for delivery, not delivered. If delivery confirmation matters, query the mailbox for the sent item or direct the user to the provider/Synatra UI.
