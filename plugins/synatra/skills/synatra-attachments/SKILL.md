---
name: synatra-attachments
description: "Manage Synatra entity attachments with upload/list/download/link/unlink operations. Use when a user wants to attach files to tasks or any supported object, fetch attachment lists, or generate download URLs. Write operations are approval-gated and correlated with X-Run-Id. Use --env dev to target development."
metadata:
  {
    "openclaw":
      {
        "emoji": "📎",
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

# Synatra Attachments Skill

## Canonical capabilities

<!-- synatra-capability-source -->
At the beginning of every task, canonicalize this skill directory with `pwd -P`, resolve the first existing preflight file from `../shared/synatra-preflight.md` (repository layout) or `../.shared/synatra-preflight.md` (installed plugin layout), and follow it completely before using local workspace state or making an API request. The preflight resolves and exports `SYNATRA_CLI`.

Before any write or delete, show the exact workspace and payload, obtain explicit user approval, and only then add `--confirm yes`. A credential grant or server approval policy never substitutes for that approval.

Run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-attachments --json` before treating operation support, required permissions, ownership, or transport maturity as factual. Do not maintain a separate endpoint or permission inventory in this skill; prose is only workflow, safety, and interpretation guidance.

Read [references/operations.generated.md](references/operations.generated.md) when selecting an exact operation or constructing a canonical CLI request command.

Manage attachments for Synatra entities through the generic attachments API.

## Configuration

Credentials resolve via `skills/shared/resolve-env.sh` (env vars → native OS credential store → `~/.config/circeaura/assistant-workspaces.json` → legacy `~/.openclaw/openclaw.json`). macOS uses Keychain with account `<credential-profile>` and service `synatra:<baseUrl>`; Windows uses Credential Manager with target `synatra:<credential-profile>:<baseUrl>`.

After the shared preflight, use `--env <workspace>` to target the selected routing alias. `skills/shared/synatra-env-list.sh` only inspects cached aliases and cannot determine remote access.


## Helper Script

```bash
# List task attachments
skills/synatra-attachments/scripts/synatra-attachments.sh --env "$SYNATRA_WORKSPACE" list --entity-type task --entity-id TASK-123

# Upload a local file to a task
skills/synatra-attachments/scripts/synatra-attachments.sh --env "$SYNATRA_WORKSPACE" --confirm yes upload --entity-type task --entity-id TASK-123 --file ./proposal.pdf

# Get a signed download URL
skills/synatra-attachments/scripts/synatra-attachments.sh --env "$SYNATRA_WORKSPACE" download-url ATTACHMENT-ID --entity-type task --entity-id TASK-123

# Link an existing attachment to a deal
skills/synatra-attachments/scripts/synatra-attachments.sh --env "$SYNATRA_WORKSPACE" --confirm yes link ATTACHMENT-ID --entity-type deal --entity-id DEAL-42 --relationship reference

# Unlink and hard-delete if orphaned
skills/synatra-attachments/scripts/synatra-attachments.sh --env "$SYNATRA_WORKSPACE" --confirm yes unlink ATTACHMENT-ID --entity-type task --entity-id TASK-123 --hard-delete-if-orphan true
```


## Task + Files Workflow

When a user asks to "create a task with files", do this in order:

1. Create the task (`synatra-task-write`).
2. Upload files to that task (`synatra-attachments upload --entity-type task --entity-id <taskId>`).
3. Confirm with `list` that attachments are present.

## Common Errors

- `UNSUPPORTED_ENTITY_TYPE`
- `ENTITY_NOT_FOUND`
- `ATTACHMENT_TOO_LARGE`
- `ATTACHMENT_EXTENSION_BLOCKED`
- `ENTITY_ATTACHMENT_LIMIT_REACHED`
- `APPROVAL_REQUIRED`
