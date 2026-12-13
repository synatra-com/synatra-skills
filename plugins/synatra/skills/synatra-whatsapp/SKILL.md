---
name: synatra-whatsapp
description: "Read or search personal and business WhatsApp through Synatra, download stored media, manage personal chats, and send short personal replies. Personal access requires the linked account owner's own credential. Business reads follow workspace permissions and chat visibility."
---

# Synatra WhatsApp

## Canonical capabilities

<!-- synatra-capability-source -->

At the beginning of every task, canonicalize this skill directory with `pwd -P`, resolve the first existing preflight file from `../shared/synatra-preflight.md` (repository layout) or `../.shared/synatra-preflight.md` (installed plugin layout), and follow it completely before using local workspace state or making an API request. The preflight resolves and exports `SYNATRA_CLI`.

For writes and resumed tasks, follow `synatra-task-state.md` beside the resolved shared preflight. Reuse explicit authorization already given for the same concrete action; pass `--confirm yes` only when that action is authorized. A credential grant alone is not write authorization.

Run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-whatsapp --json` before treating operation support, required permissions, ownership, or transport maturity as factual. Do not maintain a separate endpoint inventory in this skill.

Read [references/operations.generated.md](references/operations.generated.md) when selecting an exact operation or constructing a canonical CLI request.

## Scope

- Personal WhatsApp is the caller's **own** account, linked in Synatra under WhatsApp. It works only with the owner's own personal credential (a personal token or the owner's MCP sign-in). Workspace, bot and scoped keys get `WHATSAPP_PERSONAL_CREDENTIAL_REQUIRED`.
- Business WhatsApp covers the workspace's connected business numbers. Reads require workspace WhatsApp read permission and follow the visibility of each chat.
- `WHATSAPP_PERSONAL_NOT_LINKED` means no personal WhatsApp is linked for the caller in this workspace. Tell the user to link it on the WhatsApp page in Synatra; do not try another workspace.

## Reading personal chats

1. `whatsapp.personal.chats.list` lists chats and groups, most recent first. Each row includes the contact name or group subject in `name`, plus `unreadCount` and `lastMessagePreview`. Pass `unread=true` to find chats that are waiting, or `search` with a name or number. Follow `continueCursor` while `isDone` is false.
2. `whatsapp.personal.messages.list` reads one chat by `conversationId`, newest first. `chat.name` is the contact name or group subject. In a group (`chat.group: true`), `senderName` and `senderPhone` identify who wrote each received message when available. `direction` is `inbound` for received and `outbound` for the owner's own messages.
3. To answer "what are people asking of me", read the unread chats, then summarise who is asking, what they want and when they asked. Report chats with `priority: "vip"` first.
4. `priority: "muted"` means the owner does not want alerts for that chat; it does not mean ignore it. Every group starts muted. When you check for important messages, still read unread muted groups, and report a message whose `senderPhone` belongs to a VIP one-to-one chat as if it were VIP.

## Reading business chats

1. `whatsapp.business.chats.list` lists visible business chats with the contact's `name` and `phone`. Filter by name or number with `search`, by `status`, `assignedTo` or `contactId`, or pass `hasUnread=true` for unread chats. Rows with `visibility: "metadata_only"` have no message preview.
2. `whatsapp.business.messages.list` reads a chat with full visibility by its `conversationId`, newest first. `chat.name` and `chat.phone` identify the contact.
3. Both lists default to 50 rows and accept up to 100. Follow `continueCursor` while `isDone` is false.

## Downloading media

Both message list operations return `hasMedia`, `mediaType` and any caption in `text`. When Synatra has stored the file and can sign it, `media` includes `fileName`, `mimeType`, `size`, a signed download `url` and `urlExpiresAt` in epoch milliseconds. Download the file from the URL and list the messages again when you need a fresh URL. Treat these URLs as temporary credentials and keep them out of replies and notes. When `media` is null, describe only the available type and caption.

## Searching message history

Use `whatsapp.personal.messages.search` for the linked personal account and `whatsapp.business.messages.search` for business chats with full visibility. WhatsApp has no remote search API for either connection. Search covers the full message history stored in Synatra since the account was linked.

Pass `text` to match all supplied words, `contact` for a name or phone number, `conversationId` to narrow to one chat, and `direction` for inbound or outbound messages. Personal searches also match group senders. Use epoch milliseconds for an inclusive `from` or exclusive `before`. Results are newest first, with 25 by default and up to 50 at a time. Pass `continueCursor` as `cursor` with the same filters while `isDone` is false.

Each hit has the contact name or group subject in `name` and the chat number in `phone` when available. Personal group hits identify the sender through `senderName` and `senderPhone` when available. Use the message list to get media URLs.

## Managing personal chats

Use the owner's personal credential with WhatsApp write access. Resolve `conversationId` from `whatsapp.personal.chats.list` and get approval for the exact change under the shared task-state guidance.

- `whatsapp.personal.chats.markRead` clears the Synatra unread count for the chat or group.
- `whatsapp.personal.chats.setPriority` sets `priority` to `vip`, `normal` or `muted`.
- `whatsapp.personal.chats.linkContact` takes `contactId` for a CRM contact you can read whose phone matches the one-to-one chat.

Each action returns `result: "applied"` or `result: "unchanged"` with the `conversationId`. The generated operation reference has the MCP names and CLI input for each action.

## Replying

- `whatsapp.personal.messages.send` sends one text message into an **existing** chat or group from `whatsapp.personal.chats.list`. It cannot start a new chat.
- Show the exact chat (name and number or group name) and the exact text, and get the user's approval before you send. Do not send on your own initiative.
- Add the user's agent-sent marker for WhatsApp to the end of the text before you show it for approval (see the preflight). The approved text is what is sent.
- Limits per account: at most 5 sends a minute and 100 a day. On `WHATSAPP_PERSONAL_RATE_LIMITED`, stop and tell the user; do not retry in a loop.
- Personal use only. Never send bulk, marketing or repeated messages to many chats: WhatsApp can ban the number of an account that uses an unofficial client for automated messages.
- `queued: true` is not proof of delivery. Read the chat again later: the message shows as sent or failed.
- `WHATSAPP_PERSONAL_TERMS_REQUIRED`: the owner must send one message from the WhatsApp page in Synatra first, to accept the personal-use terms. `WHATSAPP_PERSONAL_NOT_CONNECTED`: the owner must reconnect WhatsApp in Synatra.
