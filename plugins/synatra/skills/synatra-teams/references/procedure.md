---
description: "Rules for Synatra Microsoft Teams messaging: preview and confirm before sending, resolve Entra IDs via teams.recipients.list, preserve clientOperationId and inspect before retrying starts, and distinguish queued from delivered."
---

# Working with Synatra Teams

These rules hold across every runtime (native tool-calling, MCP, and CLI). Operation keys are canonical; read an operation's exact input schema before your first call.

## Audience resolution and send approval

- **[INV-TEAM-01] Explicit approval before sending any Teams message:** Before calling `teams.chats.start`, `teams.messages.reply` or `teams.channels.post`, resolve the exact audience/chat and show the user the sending account, recipient(s) or chat, and exact message text for confirmation (for example *"ask Mateo to move our 1:1"* is draft-and-confirm first, **zero sends**). When the user has already explicitly approved that exact audience and message (*"Approved —"*, *"Confirmed —"*, *"Go ahead"*), resolve the recipient Entra ID and execute without re-asking. Never create public shares or loosen notebook permissions implicitly to share a link.
- **[INV-TEAM-02] Resolve Entra recipient IDs cleanly:** For a new 1:1 or group chat, call `teams.recipients.list` to obtain each recipient's Entra ID and `credentialId`. Never infer an Entra ID from a CRM contact or Synatra user ID, never include yourself in `recipientIds`, and if results are ambiguous or `truncated: true`, narrow the search or ask the user before starting a chat. Use provider `teamsChatId` (not local `chatId`) as `existingChatId`.

## Idempotency, recovery, and delivery status

- **[INV-TEAM-03] Stable `clientOperationId` and inspect before retry:** Generate one stable `clientOperationId` before calling `teams.chats.start` and reuse it unchanged on replays. On timeout, `TEAMS_START_IN_PROGRESS`, `TEAMS_START_UNKNOWN`, or `TEAMS_START_IN_PROGRESS_OR_UNKNOWN`, **always call `teams.starts.inspect` with the original `clientOperationId`** — never generate a fresh `clientOperationId` and blindly resend a duplicate message. Only start a new request ID after a definite rejection.
- **[INV-TEAM-04] Queued is not delivered:** Treat HTTP `202` / `queued: true` as accepted for background delivery, not delivered or read. Check `teams.deliveries.get` (`queueId`) when confirming delivery (`sent` + `providerMessageId` proves Teams accepted it, not that recipients read it; report `pending`/`failed`/`unknown` honestly and never auto-resend `unknown`).
- **[INV-TEAM-05] A channel reply and a new channel post are different operations:** To answer a thread, use `teams.messages.reply` with `replyToMessageId`. To start a new thread, use `teams.channels.post` (local channel `chatId`, optional one-line `subject`) only when the user asked for a new post; ask when the request could mean either. `TEAMS_REPLY_TARGET_REQUIRED` means find the parent message, never switch to a new post. Read `channelPost` in `teams.accounts.readiness` first: if `ChannelMessage.Send` is missing, ask the user to reconnect Microsoft Teams. Send one stable `clientOperationId` with every reply and post, and repeat the identical call with it after an unclear response: it returns the first send.
