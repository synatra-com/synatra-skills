---
name: synatra-teams
description: "Read and reply to Microsoft Teams chats through the Synatra assistant REST API. Use when a user wants to see their Teams conversations, inspect messages, or reply in an existing chat or channel thread. Supports --env <workspace> to target a specific workspace."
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

# Synatra Teams Skill

## Canonical capabilities

<!-- synatra-capability-source -->
At the beginning of every task, canonicalize this skill directory with `pwd -P`, resolve the first existing preflight file from `../shared/synatra-preflight.md` (repository layout) or `../.shared/synatra-preflight.md` (installed plugin layout), and follow it completely before using local workspace state or making an API request. The preflight resolves and exports `SYNATRA_CLI`.

Before any write or delete, show the exact workspace and payload, obtain explicit user approval, and only then add `--confirm yes`. A credential grant or server approval policy never substitutes for that approval.

Run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-teams --json` before treating operation support, required permissions, ownership, or transport maturity as factual. Do not maintain a separate endpoint or permission inventory in this skill; prose is only workflow, safety, and interpretation guidance.

Read [references/operations.generated.md](references/operations.generated.md) when selecting an exact operation or constructing a canonical CLI request command.

Use the Synatra Teams REST API through the shared assistant capability layer. This skill is user-scoped: it only exposes chats and messages connected to the authenticated user's Teams credentials.

## Configuration

Credentials resolve via `skills/shared/resolve-env.sh` (env vars → native OS credential store → `~/.config/circeaura/assistant-workspaces.json` → legacy `~/.openclaw/openclaw.json`). macOS uses Keychain with account `<credential-profile>` and service `synatra:<baseUrl>`; Windows uses Credential Manager with target `synatra:<credential-profile>:<baseUrl>`.

After the shared preflight, use `--env <workspace>` to target the selected routing alias. `skills/shared/synatra-env-list.sh` only inspects cached aliases and cannot determine remote access.

## Workspace Targeting

All commands accept `--env <workspace>`:

- Pass the explicitly selected workspace name (for example, `spider`)
- `--env dev`
- `--env circeaurasupport`

Run `skills/shared/synatra-env-list.sh` only to inspect cached routing aliases; use authoritative discovery to determine access.


## Helper Script

```bash
# Show whether Teams is connected for the current user
skills/synatra-teams/scripts/synatra-teams.sh --env "$SYNATRA_WORKSPACE" status

# List accessible Teams chats
skills/synatra-teams/scripts/synatra-teams.sh --env "$SYNATRA_WORKSPACE" chats --limit 20

# Filter to meeting chats only
skills/synatra-teams/scripts/synatra-teams.sh --env "$SYNATRA_WORKSPACE" chats --chat-type meeting

# Get one chat
skills/synatra-teams/scripts/synatra-teams.sh --env "$SYNATRA_WORKSPACE" get TC-123

# List recent messages in a chat
skills/synatra-teams/scripts/synatra-teams.sh --env "$SYNATRA_WORKSPACE" messages TC-123 --limit 25

# Reply in a 1:1 or group chat
skills/synatra-teams/scripts/synatra-teams.sh --env "$SYNATRA_WORKSPACE" --confirm yes reply TC-123 --body "I can do 3pm."

# Reply in a channel thread
skills/synatra-teams/scripts/synatra-teams.sh --env "$SYNATRA_WORKSPACE" --confirm yes reply TC-456 --reply-to TM-789 --body "Looks good to me."
```

## Notes

- Channel replies require `--reply-to <messageId>`.
- The write path queues a reply; it does not create a brand-new channel post.
- Write operations send `X-Run-Id` and record approval challenges so OpenClaw webhook correlation still works if approvals are enabled.
