---
name: synatra-teams
description: "Read Teams conversations, resolve people, start or reuse 1:1/group chats with an initial message, and queue replies through Synatra. Use for Microsoft Teams messaging. New channel posts are not supported."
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
At the beginning of every task, canonicalize this skill directory with `pwd -P`, resolve the first existing preflight file from `../shared/synatra-preflight.md` (repository layout) or `../.shared/synatra-preflight.md` (installed plugin layout), and follow it completely before using local workspace state or making an API request. The preflight resolves and exports `SYNATRA_CLI`.

For writes and resumed tasks, follow `synatra-task-state.md` beside the resolved shared preflight. Reuse explicit authorization already given for the same concrete action; pass `--confirm yes` only when that action is authorized. A credential grant alone is not write authorization.

Run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-teams --json` before treating operation support, required permissions, ownership, or transport maturity as factual. Do not maintain a separate endpoint or permission inventory in this skill; prose is only workflow, safety, and interpretation guidance.

Read [references/operations.generated.md](references/operations.generated.md) when selecting an exact operation or constructing a canonical CLI request command.

This skill is user-scoped and exposes only conversations connected to the authenticated user's Teams credentials.

## Required workflow

1. Select the exact workspace, inspect live capabilities, and check Teams connection status when availability is uncertain. A listed operation does not prove that the connected account has its Microsoft consent. Use `teams.accounts.readiness` with the selected `credentialId` to distinguish connection, stored scope prerequisites and unverified live entitlement. Missing scopes describe stored metadata; do not request broader grants or reconnect without explicit authorization.
2. For an existing conversation, list chats and resolve its audience, context and recent activity. Chat reads include the owning `credentialId`, provider `teamsChatId` and a cached `membersSummary` of up to 25 basic identities. The snapshot can be incomplete or stale; it is not proof of the current audience. Use provider `teamsChatId` (not local `chatId`) as start's `existingChatId`; start checks live membership. Read recent messages before replying. For channels, channel replies require `replyToMessageId`; resolve the exact parent.
3. For a new audience, use `teams.recipients.list` to resolve each name to an Entra ID and email/UPN in the connected account's directory. It returns the selected `credentialId`; keep that account for the start. Ask the user to resolve ambiguous people or accounts. Truncated results are incomplete: narrow the search, preferably to an exact email/UPN. Never infer an Entra ID from a CRM contact or Synatra user ID. Do not include yourself in `recipientIds`.
4. Establish authorization for the exact audience or channel, workspace, sending account, message, links and rendered content. Reuse explicit authorization already given for that action; ask only when a material detail remains unresolved. A notebook link does not grant access: never create a public share or change notebook permissions implicitly.
5. Use `teams.chats.start` for create-or-reuse plus the initial queued message. It reuses an exact audience from fresh Graph, including chats absent from sync. If multiple groups match, present the returned candidates and obtain the intended `existingChatId`. An explicit chat is still checked for an exact audience. Topic names do not identify an audience and do not rename a reused group. This path supports at most nine other people, in the connected tenant.
6. Generate one stable `clientOperationId` before calling start and preserve it with unchanged input across retries on every surface, including MCP. Header run IDs are correlation only; MCP can generate a fresh header on each call. A completed replay returns the original receipt. On `TEAMS_START_UNKNOWN` or `TEAMS_START_IN_PROGRESS_OR_UNKNOWN`, stop writes and use `teams.starts.inspect` with the original `clientOperationId` to inspect the permanent receipt, reservation and accessible delivery evidence, then request operator reconciliation; never try a new operation ID to bypass uncertainty. A definite rejection can be corrected with a new request ID. Inspection is read-only and cannot unlock or prove absence at Microsoft. A null reservation is unverified legacy evidence; a null delivery may be inaccessible or absent, never proof that no message was sent.
7. Use `teams.messages.reply` for subsequent messages or an existing channel thread. Treat `202`/`queued:true` as accepted for delivery, not delivered. Read `teams.deliveries.get` using `queueId`: `sent` plus `providerMessageId` proves Teams accepted the message, not that recipients read it. Pending/processing/failed/unknown must be reported accurately; unknown must not be resent automatically. Re-reading synced messages can supply additional evidence but sync absence does not prove delivery failed.
8. Lead with the human result and audience. Keep raw IDs out of the answer unless needed for ambiguity, verification or troubleshooting.

## Message formatting

Replies and initial chat messages default to HTML. Plain text is escaped safely:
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

For HTML content, preserve the approved rendered meaning. Do not escalate importance without instruction. The start path uses normal importance. The convenience shell helper below covers existing reads/replies; use the canonical CLI request surface in [the generated reference](references/operations.generated.md) for readiness, lookup, start, inspection and delivery. Attachments and structured mentions are unsupported: the actual queue transport does not forward those fields. HTML alone does not establish file access or a mention notification.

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
```

When a reply fails or returns an approval challenge, preserve the exact body and target in the report so the user can distinguish “not queued” from “queued but not yet observed”.
