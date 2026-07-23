# Email search

`emails.search` uses provider-native full-text search across connected mailboxes:

- Exchange uses Microsoft Graph `$search` across subject, body, sender, and recipients.
- Gmail uses Gmail `q` operators.
- Supported filters include sender, recipient, attachment presence, and date bounds.

Results are capped at 50 across all mailboxes. Per-mailbox failures appear in `metadata.errors` without discarding successful results from other mailboxes; report material partial failures.

If a result lacks canonical `id`, hydrate it before calling get, content, reply, forward, draft reply, or draft forward. Pass the same mailbox and the result's provider identity to `hydrate`, then use the returned `id` for follow-up operations.
