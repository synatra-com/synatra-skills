# Email search

`emails.search` searches the mail synced to Synatra, newest first. It reads
Synatra's own copy of the mail, never Exchange or Gmail directly, so it is
fast and every result has its canonical `id`.

What it covers:

- Every mailbox you can read, and the threads shared with you from other
  mailboxes (delegated or shared threads, and company mail routed to you).
- With `mailboxAddress`, only that mailbox (and the threads shared with you
  from it).
- Every folder, including mail from a mailbox that is now disconnected.
- Not: Exchange and Gmail mail older than the mailbox's sync window (3
  months unless widened; `syncWindow.months` on `emails.mailboxes.list`),
  mail not synced yet, folders a mailbox does not sync, or
  attachment file names and contents. For those, search one mailbox live
  (below).

## Live search of one mailbox

`emails.provider.list` with `query` asks Exchange, Gmail or IMAP to search one
mailbox now, over its whole history: whole bodies, and mail Synatra has not
synced. Use it when `emails.search` does not find the message, or the user
asks about mail older than the mailbox's sync window.

- One mailbox per call: pass its `mailboxId` from `emails.mailboxes.list`.
  Do not run it across every mailbox: each call uses that mailbox's provider
  capacity, which mailbox sync also needs.
- `after` and `before` are required. For the whole history use
  `"after":"1970-01-01T00:00:00Z"` and a `before` after now.
- `query` uses the provider's own matching (Exchange KQL, Gmail search, IMAP
  `TEXT`), not the word rules of `emails.search`. A metadata-only mailbox matches subject,
  sender and recipients only.
- Results are metadata with provider IDs, not canonical `id`s. Read one with
  `emails.provider.get`. Follow `nextCursor` with exactly the same body,
  `query` included; a cursor does not work with a different `query`.
- A page can hold fewer than `limit` messages, or none, while `hasMore` is
  true. A `429 RATE_LIMITED` means the provider was busy and nothing ran:
  wait for `Retry-After`, then repeat the same request.

<!-- mcp:omit -->
```bash
"$SYNATRA_CLI" request --env "$SYNATRA_WORKSPACE" --operation emails.provider.list \
  --input '{"body":{"mailboxId":"<discovered-resource>","query":"quarterly budget","after":"1970-01-01T00:00:00Z","before":"2030-01-01T00:00:00Z","limit":25}}' --json
```
<!-- /mcp:omit -->
<!-- mcp:only
```text
emails_provider_list({"mailboxId":"MAILBOX-ID","query":"quarterly budget","after":"1970-01-01T00:00:00Z","before":"2030-01-01T00:00:00Z","limit":25})
```
-->

For date-range browsing and cleanup of old mail, see
[historical-cleanup.md](historical-cleanup.md).

## Filters

`emails.search` filters (at least one; every filter given must match):

- `query`: up to 8 words. Every word must start a word of the subject, the
  sender or recipient names and addresses, or the first 4,000 characters of
  the body (after quoted history is removed). `invo` finds "invoice"; `voice`
  does not. There is no stemming and no relevance ranking.
- `from`: `@example.com` is exactly that sender domain, `name@example.com`
  exactly that address, any other text any sender address or display name
  that contains it.
- `to`: the same rule over To and Cc recipients. Bcc is never searched.
- `hasAttachments`: `true` or `false`.
- `after` (inclusive) and `before` (exclusive): an ISO-8601 date (read as UTC
  midnight) or date-time. A message with no received time never matches a
  date filter.

Paging: `limit` is 1 to 50 a page (default 25). When `hasMore` is true, pass
`nextCursor` back as `cursor` with the same filters. A page can hold fewer
results than `limit` and still have a `nextCursor`: the search stopped at its
read bound and the next page continues from there. `metadata.truncated` is
the same as `hasMore`.

Refusals:

- `422 EMAIL_SEARCH_TOO_BROAD`: the search reads more mail than its bounds
  (more than 8 words, a word or a sender with more than 20,000 messages, or
  filters with no word that matched nothing in the newest 10,000 messages). A
  retry gives the same answer: add a more specific word, a sender, a mailbox
  or a date range.
- `400 EMAIL_SEARCH_DATE_INVALID`: `after` or `before` is not an ISO-8601 date.
- `409 EMAIL_CURSOR_EXPIRED`: search again without the cursor.
- `503 EMAIL_READ_UNAVAILABLE`: the mail store is not available; retry.

`emails.hydrate` is deprecated: search results always carry the canonical
`id`. Use that `id` for get, content, reply, forward, draft reply and draft
forward.
