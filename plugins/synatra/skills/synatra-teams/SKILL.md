---
name: synatra-teams
description: "Read Microsoft Teams chats and messages and queue replies through Synatra. Use when a user wants to find a Teams conversation, inspect recent messages, reply in a 1:1 or group chat, or reply to an existing channel thread. This skill does not create new chats or new channel posts."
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

1. Select the exact workspace, inspect live capabilities, and check Teams connection status when availability is uncertain.
2. List chats and resolve the intended conversation by chat type, title, participants, team/channel context, and recent activity. Do not choose from a name match alone when multiple chats are plausible.
3. Read the chat and recent messages before composing a reply. For a channel chat, resolve the exact parent message because channel replies require `replyToMessageId`.
4. Show the user the exact audience or channel, conversation, reply target when applicable, message body, content type, importance, and workspace. Obtain explicit approval.
5. Queue the reply with `teams.messages.reply`. Do not use this operation to imply that a new chat or new channel post can be created.
6. Treat HTTP `202` and `queued: true` as accepted for delivery, not delivered. Report `queueId` and `messageId` when useful. If delivery confirmation matters, re-read messages and say whether the message is observable; otherwise state that it remains queued.
7. Lead with the human result and audience. Keep raw IDs out of the answer unless needed for ambiguity, verification, or troubleshooting.

Never infer recipients from the latest message alone. For HTML content, ensure the user approved the rendered meaning and do not silently change plain text into HTML. Preserve the user's requested importance; do not escalate to high or urgent without instruction.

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
