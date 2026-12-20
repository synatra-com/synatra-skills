# Synatra plugin

Synatra is a CRM and operations platform. This plugin lets Claude Code and
Codex work in your Synatra workspaces: find contacts, leads, companies and
deals, manage tasks and projects, read and draft email, check your calendar,
read Teams conversations, keep notebook pages, and load your private agent
brief and shared team memory at the start of a session.

You need a Synatra account. Get one at [synatra.com](https://www.synatra.com).

## Install

Claude Code:

```text
/plugin marketplace add <this repository URL>
/plugin install synatra@synatra
```

Codex: add this repository as a plugin marketplace, then install **Synatra**
from the Plugins view.

Start a new session and ask: "Sign in to Synatra and list my workspaces."
Your browser opens the Synatra sign-in page. Choose which workspaces this
connection can reach. Never paste a token into the chat.

## What the plugin contains and runs

- `skills/` contains Markdown skill guides. They tell the agent which Synatra
  operation to use for a task, and which actions need your confirmation.
- `bin/synatra` is the Synatra command-line client, a bundled Node.js 22
  program. The skills run it to call the Synatra API. It is generated from the
  Synatra CLI source and is not edited by hand.
- `hooks/hooks.json` (Claude Code only) runs one `SessionStart` hook:
  `bin/synatra memory bootstrap --hook --max-chars 9500`. It loads your private
  agent brief and the team guidance for the current repository or folder from
  Synatra, and adds at most 9,500 characters to the session context. If you are
  not signed in, or Synatra is unavailable, it loads no private content. The
  hook does nothing if `bin/synatra` is missing. The Codex manifest declares no
  hooks.

## What the plugin can do in your name

The plugin has no MCP server of its own. Its skills run `bin/synatra`, which
calls the Synatra API at `https://convex-actions.synatra.com` as you. The
Synatra API can do everything that your Synatra role allows, including these
actions that reach other people or cannot be undone:

- **Send.** Send email, email replies and invoices from your connected
  mailbox. Launch or schedule email campaigns and send campaign tests. Send
  Microsoft Teams messages and personal WhatsApp messages as you. Send
  messages to Synatra agents.
- **Publish.** Publish or schedule social media posts. Publish websites,
  forms, quotes and automation workflows. Create public share links for files.
- **Delete.** Delete CRM records (contacts, companies, leads, deals, tasks,
  notes, calls, meetings), projects, notebook pages, forms, media, files and
  other workspace records.
- **Pay.** Record a payment against an invoice. The plugin never moves money
  or charges a card.
- **Change access.** Add people to projects, change a project's visibility or
  owner, share notebook pages, share a mailbox with a colleague, add members to
  workspace teams and change the permissions of Synatra agents.

The skills tell the agent to ask for your confirmation before any of these
actions. Synatra itself checks your permissions on every call, and some
actions also need approval in Synatra before they run.

## Network and data

The client sends requests only to Synatra:

- `https://convex-actions.synatra.com` for the Synatra API and OAuth tokens.
- `https://app.synatra.com` for browser sign-in and consent.

Requests carry the inputs of the operation the agent runs (for example, a
contact search term or the text of a draft email) and an identifier for the
current repository or folder when memory is enabled. The repository identifier
is its canonical remote name, not a local path. Local files are sent only when
you ask the agent to upload or attach one.

Sign-in uses OAuth with PKCE. The client stores the rotating refresh token in
the macOS Keychain or Windows Credential Manager. On Linux it reads a
`SYNATRA_PERSONAL_KEY` environment variable that you configure. Each access
token lasts one hour. You can revoke a connection at any time in Synatra under
**Settings → Personal → Aria → Clients & channels**.

Writes follow your Synatra permissions. Sending email, publishing content and
other outbound actions ask for your confirmation, and some need approval in
Synatra first.

## Links

- Website: https://www.synatra.com
- Support: https://www.synatra.com/support (support@synatra.com)
- Privacy policy: https://www.synatra.com/privacy-policy
- Terms of service: https://www.synatra.com/terms-of-service
