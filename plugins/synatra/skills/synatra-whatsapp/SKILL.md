---
name: synatra-whatsapp
description: "Read the caller's own linked personal WhatsApp chats and groups through Synatra, see who is waiting for a reply, and send a short reply into an existing chat. Use when a user asks what people have sent them on WhatsApp, to catch up on a WhatsApp chat or group, or to reply on WhatsApp. Owner only, with the owner's own personal credential; it cannot start a new chat or send in bulk."
---

# Synatra WhatsApp (personal)

## Canonical capabilities

<!-- synatra-capability-source -->

At the beginning of every task, canonicalize this skill directory with `pwd -P`, resolve the first existing preflight file from `../shared/synatra-preflight.md` (repository layout) or `../.shared/synatra-preflight.md` (installed plugin layout), and follow it completely before using local workspace state or making an API request. The preflight resolves and exports `SYNATRA_CLI`.

For writes and resumed tasks, follow `synatra-task-state.md` beside the resolved shared preflight. Reuse explicit authorization already given for the same concrete action; pass `--confirm yes` only when that action is authorized. A credential grant alone is not write authorization.

Run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-whatsapp --json` before treating operation support, required permissions, ownership, or transport maturity as factual. Do not maintain a separate endpoint inventory in this skill.

Read [references/operations.generated.md](references/operations.generated.md) when selecting an exact operation or constructing a canonical CLI request.

## Scope

- This is the caller's **own** personal WhatsApp, linked in Synatra under WhatsApp. It works only with the owner's own personal credential (a personal token or the owner's MCP sign-in). Workspace, bot and scoped keys get `WHATSAPP_PERSONAL_CREDENTIAL_REQUIRED`. There is no parameter for another person's WhatsApp.
- Business WhatsApp (the workspace's shared numbers) is not on this surface.
- `WHATSAPP_PERSONAL_NOT_LINKED` means no personal WhatsApp is linked for the caller in this workspace. Tell the user to link it on the WhatsApp page in Synatra; do not try another workspace.

## Reading

1. `whatsapp.personal.chats.list` lists chats and groups, most recent first, with `unreadCount` and `lastMessagePreview`. Pass `unread=true` to find chats that are waiting, or `search` with a name or number. Follow `continueCursor` while `isDone` is false.
2. `whatsapp.personal.messages.list` reads one chat, newest first, with its `conversationId`. In a group (`group: true`), `senderName` and `senderPhone` show who wrote each received message. `direction` is `inbound` for received and `outbound` for the owner's own messages.
3. Media shows only as `hasMedia`, `mediaType` and any caption in `text`. Say that you could not see a photo, voice note or document; do not guess its content.
4. To answer "what are people asking of me", read the unread chats, then summarise per person: who, what they want, and since when. Lead with the people, not the IDs.

## Replying

- `whatsapp.personal.messages.send` sends one text message into an **existing** chat or group from `whatsapp.personal.chats.list`. It cannot start a new chat.
- Show the exact chat (name and number or group name) and the exact text, and get the user's approval before you send. Do not send on your own initiative.
- Limits per account: at most 5 sends a minute and 100 a day. On `WHATSAPP_PERSONAL_RATE_LIMITED`, stop and tell the user; do not retry in a loop.
- Personal use only. Never send bulk, marketing or repeated messages to many chats: WhatsApp can ban the number of an account that uses an unofficial client for automated messages.
- `queued: true` is not proof of delivery. Read the chat again later: the message shows as sent or failed.
- `WHATSAPP_PERSONAL_TERMS_REQUIRED`: the owner must send one message from the WhatsApp page in Synatra first, to accept the personal-use terms. `WHATSAPP_PERSONAL_NOT_CONNECTED`: the owner must reconnect WhatsApp in Synatra.
