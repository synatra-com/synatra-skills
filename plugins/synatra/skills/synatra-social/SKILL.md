---
name: synatra-social
description: "Manage Synatra social posting through the assistant REST API. Use when a user wants to list connected social accounts, draft or edit posts, schedule or cancel posts, attach or generate media, or browse swipe files, templates, and snippets."
metadata:
  {
    "openclaw":
      {
        "emoji": "📣",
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

# Synatra Social Skill

## Canonical capabilities

<!-- synatra-capability-source -->
At the beginning of every task, canonicalize this skill directory with `pwd -P`, resolve the first existing preflight file from `../shared/synatra-preflight.md` (repository layout) or `../.shared/synatra-preflight.md` (installed plugin layout), and follow it completely before using local workspace state or making an API request. The preflight resolves and exports `SYNATRA_CLI`.

For writes and resumed tasks, follow `synatra-task-state.md` beside the resolved shared preflight. Reuse explicit authorization already given for the same concrete action; pass `--confirm yes` only when that action is authorized. A credential grant alone is not write authorization.

Run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-social --json` before treating operation support, required permissions, ownership, or transport maturity as factual. Do not maintain a separate endpoint or permission inventory in this skill; prose is only workflow, safety, and interpretation guidance.

Read [references/operations.generated.md](references/operations.generated.md) when selecting an exact operation or constructing a canonical CLI request command.

Drive the Synatra social posting subsystem from a CLI client (Codex, OpenClaw, scripts). All operations correspond to assistant operation keys registered in `convex/platform/api/http/social.operations.ts` — the same keys that gate Luna's web/WhatsApp tools, so audit trails are unified across surfaces.

## Configuration

Use the shared preflight for credentials and workspace selection. Do not
inspect or edit credential stores directly.

After the shared preflight, use `--env <workspace>` to target the selected
routing alias. Do not inspect local configuration to infer remote access.

## Status

Inspect the generated capability reference at runtime and use only operations whose CLI status is `live`. Never rely on remembered preview/unavailable claims or substitute direct internal-function calls.

## Observation history

When reporting post performance, select an exact account and published target.
History values are post-lifetime snapshots on UTC observation days, not daily
activity. Use the latest observation and show its age; do not sum snapshots,
invent missing days, or turn missing/unsupported metrics into zero. Connection
changes start a separate series. Report availability and truncation alongside
values, and do not infer incremental lift or causation from these observations.

## Helper Script

```bash
# Show planned commands and current wire-up status
skills/synatra-social/scripts/synatra-social.sh --env "$SYNATRA_WORKSPACE" --help

# Once the public REST routes ship, the planned commands will work as:
skills/synatra-social/scripts/synatra-social.sh --env "$SYNATRA_WORKSPACE" accounts
skills/synatra-social/scripts/synatra-social.sh --env "$SYNATRA_WORKSPACE" posts --status draft
skills/synatra-social/scripts/synatra-social.sh --env "$SYNATRA_WORKSPACE" --confirm yes draft-create \
  --text "Hello world" \
  --account-id LI-123 --account-id IG-456 \
  --tag launch
skills/synatra-social/scripts/synatra-social.sh --env "$SYNATRA_WORKSPACE" --confirm yes schedule POST-ID --at 2026-06-01T09:00:00Z
skills/synatra-social/scripts/synatra-social.sh --env "$SYNATRA_WORKSPACE" --confirm yes cancel POST-ID
skills/synatra-social/scripts/synatra-social.sh --env "$SYNATRA_WORKSPACE" assets --type image
skills/synatra-social/scripts/synatra-social.sh --env "$SYNATRA_WORKSPACE" --confirm yes generate-media \
  --type image --prompt "minimalist hero image of a turquoise wave" --size 1024x1024
```

## Approval Behaviour

Write commands send `X-Run-Id` and surface approval challenges using the shared CLI pattern (the script writes a row to `~/.openclaw/logs/write-runs.log` and prints the challenge id when policy returns `APPROVAL_REQUIRED`). Open the printed `approvalUrl` in the workspace web app to approve.

## Completing Public REST Routes

To make an operation live, implement the matching public Convex HTTP handler under `convex/platform/api/http/`, route it through the registered assistant operation and approval policy, and update the canonical transport status in `convex/platform/api/assistantCapabilityRegistry.ts`.

The capability generator and CI checks must then be regenerated. Registration alone is not proof of availability.
