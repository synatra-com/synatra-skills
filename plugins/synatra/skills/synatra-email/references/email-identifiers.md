# Email identifiers

Use the canonical `id` returned by Synatra list, search, get, or hydrate responses for every endpoint whose path takes `<emailId>`.

| Field | Use |
|---|---|
| `id` | Canonical opaque Synatra ID, normally `EML-…`; use for all Synatra message endpoints. |
| `providerMessageId` | Exchange/Gmail provider identity; use for explicit `emails.provider.*` operations in the same discovered mailbox, or to hydrate a result that lacks `id`. |
| `gmailId` | Gmail API identity; never use as a Synatra path ID. |
| `internetMessageId` | RFC 2822 threading/reference identity; not routable. |

If a provider search result omits `id`, run `hydrate` with the same provider, mailbox, and provider identity. Use only the canonical `id` returned after hydration.

Historical inspection and cleanup through `emails.provider.*` intentionally skip
hydration. Use the raw `providerMessageId` and exact `mailboxId` returned by
provider discovery/listing. Folder/label IDs come from live provider inventory,
and differ from Synatra's cached local folder IDs.

`EMAIL_ID_FORMAT_MISMATCH` means a provider identifier was supplied where Synatra expected `id`. Follow `details.hint` and re-fetch or hydrate. `EMAIL_NOT_FOUND` with a correctly shaped Synatra ID is a genuine miss; retrying with the same value usually will not help.
