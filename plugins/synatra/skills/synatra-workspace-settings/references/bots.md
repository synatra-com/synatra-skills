# Bots and bot API keys

A bot is a workspace-owned identity for system work: an integration, an import, a
monitoring agent or a script that calls the Synatra API. It cannot sign in, it takes
no seat, and its permissions are its whole authority. A bot is not a coworker: a
coworker is one person's AI agent and acts as that person. Bots are managed only
through these operations; there is no Settings screen for them.

Who can do this: a workspace admin or the workspace owner, using their own credential
with the API-keys permission (read to list, write to change). A bot's own key can never
manage bots, and neither can a coworker run. If the call is refused as forbidden, stop
and tell the user; do not look for another route.

## Rules

- **Least privilege.** Ask what the bot will do, then give it only the permissions that
  work needs. Every permission must be one the admin holds and the calling credential
  carries; anything else is refused. API access is added automatically.
- **List first.** Use `bots.list` before you create one, and reuse an existing bot for
  the same job instead of making a near-duplicate. A workspace can have at most 25 bots,
  deactivated ones included.
- **Operator bots** (`managedBy: "operator"`) are run by the Synatra team. They are
  listed so the admin can see them; every change to them is refused as not found.
- **Create** takes a stable `clientOperationId` (for example
  `bot:<workspace-slug>:<bot-name-slug>`); reuse it if the response was lost.
- **Permissions** (`bots.update_permissions`) replace the whole list. Send the complete
  list you want. A removed permission stops working on the bot's next call, also for
  keys issued earlier.
- **Kill switch.** `bots.set_active` with `active: false` stops all of the bot's keys on
  the next call. Reactivating checks its permissions again against the acting admin.

## Issue a key (CLI only)

`bots.issue_key` returns the key secret once. It is never stored and never shown again.
It is not available as an MCP tool, because a tool result would put the secret into the
conversation.

- Use the CLI with `--secret-file <new path>`. The CLI writes the secret only to that
  file, created new with owner-only permissions; it refuses a path that already exists
  and never prints the secret. Choose a path outside any repository.
- Never read the secret file back, print it, paste it into chat, a commit, a note or a
  log. Tell the user the file path and where the secret must go next (for example their
  secret store), and let them move it.
- The key's scopes must fit the bot's permissions. Expiry is 1 to 365 days (default
  365). A bot can have at most 5 live keys.
- If the response was lost, do not retry blindly: list the bot's keys, revoke the key
  you cannot account for with `bots.revoke_key`, then issue a new one.
- **Rotate** by issuing a new key, moving the consumer to it, then revoking the old key.

<!-- mcp:omit -->
Example (replace the ids, scopes and path):

```bash
"$SYNATRA_CLI" request --operation bots.issue_key --env "$SYNATRA_WORKSPACE" --confirm yes \
  --input '{"botUserId":"<bot user id>","name":"Incident agent","permissions":["<scope>"],"expiresInDays":365}' \
  --secret-file "$HOME/.local/state/synatra/incident-agent.key"
```

The output shows the key's id, prefix and expiry, and `secretFile` with the path.
<!-- /mcp:omit -->
