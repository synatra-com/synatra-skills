# Launching task threads in T3 Code

Read the user's T3 notebook/runbook first. The verified October 2026 contract
uses two HTTP dispatch commands: `thread.create`, then `thread.turn.start`.
The HTTP path does not run the web client's worktree/bootstrap shortcut.
The report therefore uses T3's native `vcs.createWorktree` RPC first, then the
two HTTP commands. It sends one task per thread, never the whole shortlist.

## Connection

The public Share page has no access to desktop credentials or cross-site
session cookies. Each computer needs its own T3 bearer session. Keep the token
in the open page's memory only: never HTML, URLs, local/session storage, logs
or copied briefings. Page refresh/disconnect removes the connection.

Issue a temporary token on the server host using its installed T3 CLI and
actual base directory. The documented standard-layout example is:

```bash
node ~/code/t3code/apps/server/dist/bin.mjs auth session issue \
  --base-dir ~/.t3code --ttl 8h --token-only
```

This is a command for the user to run and paste into the password field; do
not print an agent-held credential in tool outputs or chat. Desktop installs
may use another CLI path, data directory and port. Discover those instead of
assuming the remote-host layout. The server remains responsible for access
decisions; the page uses authenticated native endpoints (P2/P4), checks scopes
and refreshes project/model availability before effects (P12).

The browser must reach the server and permit local-network access when asked.
Use HTTPS for remote hosts. HTTP is allowed only on loopback for the user's
local computer. Do not expose a service, change its CORS policy or install a
new bridge to make a report work without a separate operator instruction.

## Native contracts

Verify these against the installed T3 source/server when protocols change:

- `GET /.well-known/t3/environment`: environment identity and version.
- `GET /api/auth/session`: authenticated state and scopes.
- `GET /api/orchestration/snapshot`: registered project IDs and workspace roots.
- `POST /api/auth/websocket-ticket`: single-use WebSocket ticket.
- `/ws?wsTicket=…`: Effect RPC JSON request/exit envelopes for
  `server.getConfig` (live provider model slugs/instance IDs) and
  `vcs.createWorktree` (new branch/worktree from the visible base ref).
- `POST /api/orchestration/dispatch`: first `thread.create` with the confirmed
  worktree, then `thread.turn.start` with the single-task briefing. Each success
  includes a numeric `sequence` receipt. Accepted does not prove execution or
  completion; use the returned environment/thread link to follow progress.

The template excludes unavailable/disabled/uninstalled providers. It uses the
server's instance ID and model slug, not a guessed provider alias. It prefers
`claude-opus-5-5`, then `gpt-6.1-sol`, while displaying the actual model/provider
and allowing the user to choose. Permission mode and worktree base are visible.
Worktree setup is left to the launched agent's canonical repo bootstrap; no
shell commands are sent by the report.

## Receipts and recovery

Before each worktree effect, record the task source URL, target, model,
environment/thread IDs and stage. Persist these identifiers in browser storage, never tokens or prompts. A shared
Web Lock serializes effects across open copies of the same review; reload and
merge persisted receipts inside that lock before checking eligibility. After every acknowledged effect,
advance the receipt. Do not retry writes automatically. A lost response leaves
an uncertain task receipt and stops the batch; unsubmitted tasks remain eligible.

Receipts prevent another launch of the same task from this review/browser,
including across computer choices and already-open tabs. They do not provide global deduplication
between browsers or reports. Launching requires writable browser storage and Web Locks support; otherwise
stop before effects while leaving report filtering and copying usable. Resolve an uncertain result in T3 before deliberately
clearing a receipt; do not promise a thread exists after a failed worktree call.

## Verification

Run all three bundled tests after edits. The T3 test uses fictional models,
projects and responses; it checks isolated task prompts/worktrees, ordered
create/start effects, valid receipts, model changes, interrupted batches,
duplicate prevention, local routing and absence of stored credentials.

Use the host's native browser to check the dialog, narrow-screen layout and
live read-only model/project discovery when authorized credentials are
available. Avoid real implementation launches as a test. Report local/remote
coverage honestly, including hosts that could not be checked.
