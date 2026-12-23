# Email error recovery

Use structured error codes and details. Do not guess mailbox addresses, identifiers, permissions, or request shapes.

| Error | Recovery |
|---|---|
| `400 VALIDATION_ERROR` | Correct the field that the error names once; then stop rather than retrying alternate workspaces or raw requests. |
| `MAILBOX_NOT_CONNECTED` | List the mailboxes, choose an exact returned `address`, and retry once. |
| `401` | Report missing or invalid credentials; do not inspect credential stores. |
| `403 AUTHORIZATION_DENIED` | Report the missing effective permission from the canonical response. |
| `403 APPROVAL_REQUIRED` | Present `approvalUrl` verbatim, wait for approval, then retry the identical write. |
| `404 EMAIL_ID_FORMAT_MISMATCH` | Recover the canonical `id` through list/search/hydrate. |
| `404 EMAIL_NOT_FOUND` | Re-fetch only if the item may have moved or been re-ingested. |
| `409 DRAFT_NOT_SYNCED` | Read the draft again until sync reaches a terminal state. |
| `409 DUPLICATE_EMAIL` | Report the existing-contact conflict; do not create a duplicate. |
| `429` | Back off at mailbox scope. |
| `500` | Report the failure and correlation/run ID; do not claim the mailbox changed. |

<!-- mcp:omit -->
For mailbox discovery, first explain `mailboxes.list` through the canonical CLI when necessary, then run:

```bash
skills/synatra-email/scripts/synatra-email.sh --env "$SYNATRA_WORKSPACE" mailboxes
```
<!-- /mcp:omit -->
<!-- mcp:only
For mailbox discovery, call:

```text
emails_mailboxes_list({})
```
-->

Choose the address matching the user's request. If the user did not specify one, use the unique primary mailbox; ask when the result is ambiguous.
