---
name: synatra-teams
description: "Read Teams conversations and retrieve chat/channel documents, resolve people, start or reuse 1:1/group chats with an initial message, start new channel posts with an optional subject, and queue replies through Synatra. Use for Microsoft Teams messaging and attachments."
metadata:
  {
    "openclaw":
      {
        "emoji": "💬",
        "requires": { "bins": ["jq"] },
        "install":
          [
            {
              "id": "brew-jq",
              "kind": "brew",
              "formula": "jq",
              "bins": ["jq"],
              "label": "Install jq (brew)",
            },
          ],
      },
  }
---

# Synatra Teams

## Canonical capabilities

<!-- synatra-capability-source -->
Follow the shared preflight once per task (`../shared/synatra-preflight.md` or installed `../.shared/synatra-preflight.md`, relative to the real skill directory). Prefer connected MCP. Use the live tool schema (compact: `synatra_search`) and skip CLI setup and discovery.

For writes and resumed tasks, follow `synatra-task-state.md` beside the resolved shared preflight. Reuse explicit authorization already given for the same concrete action; pass `--confirm yes` only when that action is authorized. A credential grant alone is not write authorization.

For CLI access, run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-teams --json` once during preflight.

Read [references/operations.generated.md](references/operations.generated.md) for CLI operations and request shapes.

This skill is user-scoped and exposes only conversations connected to the authenticated user's Teams credentials.

## Required workflow

1. Select the exact workspace, inspect live capabilities, and check Teams connection status when availability is uncertain. A listed operation does not prove that the connected account has its Microsoft consent. Use `teams.accounts.readiness` with the selected `credentialId` to distinguish connection, stored scope prerequisites and unverified live entitlement. Missing scopes describe stored metadata; do not request broader grants or reconnect without explicit authorization.
2. For an existing conversation, list chats and resolve its audience, context and recent activity. Chat reads include the owning `credentialId`, provider `teamsChatId` and a cached `membersSummary` of up to 25 basic identities. The snapshot can be incomplete or stale; it is not proof of the current audience. Use provider `teamsChatId` (not local `chatId`) as start's `existingChatId`; start checks live membership. Read recent messages before replying. For a channel, first decide whether the user wants a reply or a new post (see [Channel replies and new posts](#channel-replies-and-new-posts)); a channel reply requires `replyToMessageId`, so resolve the exact parent.
3. For a new audience, use `teams.recipients.list` to resolve each name to an Entra ID and email/UPN in the connected account's directory. It returns the selected `credentialId`; keep that account for the start. Ask the user to resolve ambiguous people or accounts. Truncated results are incomplete: narrow the search, preferably to an exact email/UPN. Never infer an Entra ID from a CRM contact or Synatra user ID. Do not include yourself in `recipientIds`.
4. Add the user's agent-sent marker for Teams to the end of the message (see the preflight), then establish authorization for the exact audience or channel, workspace, sending account, message, links and rendered content. Reuse explicit authorization already given for that action; ask only when a material detail remains unresolved. A notebook link does not grant access: never create a public share or change notebook permissions implicitly.
5. Use `teams.chats.start` for create-or-reuse plus the initial queued message. It reuses an exact audience from fresh Graph, including chats absent from sync. If multiple groups match, present the returned candidates and obtain the intended `existingChatId`. An explicit chat is still checked for an exact audience. Topic names do not identify an audience and do not rename a reused group. This path supports at most nine other people, in the connected tenant.
6. Generate one stable `clientOperationId` before calling start and preserve it with unchanged input across retries, including MCP. Header run IDs are correlation only. Automatic group starts return `TEAMS_START_IN_PROGRESS` while Synatra checks the live chats in the background. Use `teams.starts.inspect` with the original ID until it reports a completed result, a rejection, or an unknown outcome. If inspection reports `TEAMS_CHAT_AMBIGUOUS`, replay the identical start with the same ID to retrieve the saved candidates. A completed replay returns the original receipt. On `TEAMS_START_UNKNOWN` or `TEAMS_START_IN_PROGRESS_OR_UNKNOWN`, inspect the original receipt and seek operator reconciliation before any new write. Correct a definite rejection with a new request ID. Inspection is read-only and cannot unlock or prove absence at Microsoft. A null reservation is unverified legacy evidence. A null delivery leaves delivery unverified.
7. Use `teams.messages.reply` for subsequent messages or an existing channel thread, and `teams.channels.post` for a new channel post. Treat `202`/`queued:true` as accepted for delivery, not delivered. Read `teams.deliveries.get` using `queueId`: `sent` plus `providerMessageId` proves Teams accepted the message, not that recipients read it. Pending/processing/failed/unknown must be reported accurately; unknown must not be resent automatically. Re-reading synced messages can supply additional evidence but sync absence does not prove delivery failed.
8. Lead with the human result and audience. Keep raw IDs out of the answer unless needed for ambiguity, verification or troubleshooting.

## Channel replies and new posts

These are two different operations. Never substitute one for the other.

| The user wants to | Use | Target |
| --- | --- | --- |
| Answer or continue a channel thread | `teams.messages.reply` | `chatId` and `replyToMessageId` (required) |
| Start a new conversation in a channel | `teams.channels.post` | `chatId` only, with an optional `subject` |

- A new post is visible to everyone in the channel and starts a new thread. If the
  request could mean either ("post an update in #ops"), look for a matching recent
  thread, then ask. `TEAMS_REPLY_TARGET_REQUIRED` from a reply means that you must
  find the parent message. It is not a reason to start a new post.
- Resolve the channel with `teams.chats.list` and `chatType=channel`. Use its local
  `chatId`. Only a synced channel of the user's own connected account works. A chat
  returns `TEAMS_CHANNEL_REQUIRED`.
- Before the first post from an account, read `channelPost` in
  `teams.accounts.readiness`. `missingScopes: ["ChannelMessage.Send"]` means that the
  account was connected without that permission. The post is refused with
  `TEAMS_CHANNEL_SEND_CONSENT_REQUIRED`. Ask the user to reconnect Microsoft Teams in
  Synatra; do not reconnect for them or use another account. An absent `channelPost`
  comes from an older server and proves nothing.
- `subject` is one line of plain text, at most 255 characters. Omit it when the user
  did not ask for one. A reply never has a subject.
- Add the agent-sent marker at the end of `body`, never in `subject`. Confirm the
  team, channel, subject and body with the user as for any other send.
- For both replies and posts, generate one `clientOperationId` before the first call.
  After a timeout or an unclear response, repeat the call with the same ID and the
  same input: it returns the first send and does not add a second one.
  `TEAMS_OPERATION_ID_CONFLICT` means that the ID already belongs to other content.
  An ID protects a retry for 30 days after the message was sent. Without an ID, list
  the recent messages before you send again.
- A repeated call returns the first send whatever its state. Read
  `teams.deliveries.get` with the `queueId`. Use a new ID only after a `failed`
  delivery, and never resend an `unknown`.

## Calls and meetings

A call or meeting start/end appears in its chat as a `systemEventMessage` with `callEvent` (`kind` `started` or `ended`, `callType` `call` or `meeting`, `durationSeconds` on `ended`, and `participants`). Other messages have `callEvent: null`. Meeting chats and group chats carry these events. Teams does not write most 1:1 calls to the chat, so the absence of an event does not prove that no call happened.

## Read coverage and availability

Inspect `teams.chats.list` coverage before explaining an empty page. Coverage is
limited to the current actor's Teams accounts in the selected workspace, including
permitted disconnected metadata. An empty complete account inventory means no
eligible account **in this scope**, not no Microsoft connection anywhere. An
incomplete inventory leaves absence unknown. A foreign or missing credential
filter returns the same empty owner-scoped inventory; never infer its owner or cause.

For each account, distinguish `eligible`, `disconnected`, inactive usage and the
stored connection status. `teams.accounts.readiness` accepts a known owned account
even after disconnection. Stored scopes and identity do not prove live Microsoft
consent, licensing or policy. `currentAccess` and live entitlement stay unverified.

Sync evidence reuses the subscription's `lastSyncAt`, `lastPage`,
`lastAccessFailure` and `lastIncomplete`. `synced_window` means successful **chat
inventory enumeration for the recorded cutoff/window**, not complete message or
channel history or current freshness. A final page's item count is not an account
total. State the recorded times and compare them with the requested period; an old
receipt remains old even if a chat was edited recently. Missing/malformed evidence
is unknown. Denied and partial receipts remain visible; a later chat enumeration
does not prove recovery of a failed message/channel destination. An eligible empty
list with a successful inventory receipt is distinguishable from no eligible
account, but filters/pagination still bound what that list establishes.

Use the exact requested existing chat/message read to check a post-setup capability;
do not scan other accounts, reconnect, send test messages or schedule syncs.
Notification emails are partial evidence of Teams activity and cannot establish
Teams coverage. Preserve successful results, their workspace/account scope and any
per-source failures. Clients/servers that omit coverage leave it unknown.

## Searching Teams history

- Start with `teams.messages.search` to find messages in the synced chats and
  channels of your owned Teams accounts. Use keywords and narrow by account,
  chat, sender or date. Use the local `chatId` and `messageId` for Synatra reads
  and attachment discovery.
- Use `teams.provider.search` for older history or a gap in the synced copy.
  Select a `credentialId` when several accounts are connected. Check
  `searchedChats` and `searchedChannels` before interpreting an empty result.
  Microsoft Search can return a snippet, partial message details and an empty
  filtered page with a continuation. Pass `nextCursor` as `cursor` with the
  same filters. These cursors expire after 30 minutes.
- Use `teams.provider.messages.get` with the hit's provider IDs to read the
  full message. Use `teams.provider.messages.list` with `teamsChatId`, or with
  `teamId` and `channelId`. Add `parentMessageId` to list channel replies.
  For a single reply, pass its parent as `replyToProviderMessageId`. Use the
  search response's `credentialId` for the follow-up. The provider reads leave the
  synced copy untouched.

## Reading documents

Use `teams.attachments.list` on the exact local `chatId` and `messageId` returned
by `teams.messages.list`. This reads the live Microsoft message, including channel
thread replies, using that conversation's owned account. Choose the intended
`attachmentId` by name. `file_reference` establishes a link, not file access or
retrieved content. Cards, inline hosted content and external links are unsupported.

Use `teams.attachments.download_url.get` for the selected attachment. It checks
the live message again and resolves the file through Microsoft under the same
identity and existing permissions. `download_ready` means a URL was resolved;
download the bytes before claiming to have read the document. Never change consent,
redeem a sharing link, use another account or create a public share to work around
a denial. A message-read grant alone does not establish file access. Microsoft may
require existing delegated file consent as well as SharePoint/OneDrive access;
report denial and ask the owner to review it without requesting broader scopes.

The temporary URL is a bearer secret. Keep it out of normal replies, notes and logs.
Download immediately without Synatra or Microsoft Authorization headers, with a
25 MiB byte limit, HTTPS and no redirects. The provider does not return an exact
expiry (`expiresAt:null`); on an expired reference, relist and resolve a fresh URL.
Report deleted/unavailable, denied, unsupported and oversized files distinctly.

The helper reuses Synatra's signed-URL file transfer pattern, checks the downloaded
byte count and saves a private local file without overwriting an existing one:

```bash
skills/synatra-teams/scripts/synatra-teams.sh --env "$SYNATRA_WORKSPACE" attachments TC-123 TM-456
skills/synatra-teams/scripts/synatra-teams.sh --env "$SYNATRA_WORKSPACE" attachment-download TC-123 TM-456 ATTACHMENT_ID --out ./scorecard.pdf
```

`attachment-download --out` is a helper option. On MCP, call
`teams_attachments_list` and `teams_attachments_download_url_get` (`chatId`,
`messageId`, `attachmentId`). When `state` is `download_ready`, fetch `downloadUrl` straight away from a
shell under the same rules (no Authorization header, no redirects, 25 MiB limit),
for example `curl -fsS --proto '=https' --max-filesize 26214400 -o ./scorecard.pdf '<downloadUrl>'`.
Do not overwrite an existing file. A client with no shell cannot fetch or read
the document; report the file name and that it was not read.

Analyse the saved file with the host's supported document tooling. For a PDF,
`pdftotext ./scorecard.pdf -` extracts text when Poppler is installed; otherwise use
the host's existing PDF reader/extractor. An image-only PDF may require supported
OCR. A successful download does not prove text extraction or comprehension.

## Message formatting

Replies, new channel posts and initial chat messages default to HTML. Plain text is escaped safely:
blank lines become `<p>` paragraphs and single newlines become `<br>` (LF and
CRLF work alike). Basic HTML fragments retain paragraphs, lists, emphasis and
safe links; unsupported tags/attributes are filtered or shown literally. Do not
send a full email document, Outlook styles or Markdown expecting it to render.
Use `<ol><li>…</li></ol>` for formatted numbered options and short labelled links
such as `<a href="https://example.com/a">Hotel A</a>` where useful. Escape literal
text inside authored HTML, including `&`, `<` and `>`.

Omit `bodyContentType` for normal messages, or set it to `html` for authored
fragments. Explicit `text` means **literal input**, including any tags/entities;
it is escaped into HTML paragraphs/line breaks before Graph delivery too. It no
longer requests Graph's plain-text rendering mode. Do not select text merely
because your input uses newlines. Preserve the exact body and content type when
retrying a start with its original `clientOperationId`.

For HTML content, preserve the approved rendered meaning. Do not escalate importance without instruction. The start path uses normal importance. The convenience shell helper below covers existing reads/replies; use MCP or the canonical CLI request surface in [the generated reference](references/operations.generated.md) for readiness, lookup, start, inspection and delivery. Sending attachments and structured mentions is unsupported: the actual queue transport does not forward those fields. HTML alone does not establish file access or a mention notification.

## Helper examples

```bash
# Check availability and resolve a conversation
skills/synatra-teams/scripts/synatra-teams.sh --env "$SYNATRA_WORKSPACE" status
skills/synatra-teams/scripts/synatra-teams.sh --env "$SYNATRA_WORKSPACE" chats --limit 20
skills/synatra-teams/scripts/synatra-teams.sh --env "$SYNATRA_WORKSPACE" get TC-123
skills/synatra-teams/scripts/synatra-teams.sh --env "$SYNATRA_WORKSPACE" messages TC-123 --limit 25

# Queue a reply in a 1:1 or group chat
skills/synatra-teams/scripts/synatra-teams.sh --env "$SYNATRA_WORKSPACE" --confirm yes reply TC-123 --body "I can do 3pm."

# Queue a reply beneath a channel parent message
skills/synatra-teams/scripts/synatra-teams.sh --env "$SYNATRA_WORKSPACE" --confirm yes reply TC-456 --reply-to TM-789 --body "Looks good to me."

# Start a new post in a channel
skills/synatra-teams/scripts/synatra-teams.sh --env "$SYNATRA_WORKSPACE" --confirm yes post TC-456 --operation-id release-2026-01-09 --subject "Friday release" --body "The release starts at 3pm."
```

When a reply fails or returns an approval challenge, preserve the exact body and target in the report so the user can distinguish “not queued” from “queued but not yet observed”.
