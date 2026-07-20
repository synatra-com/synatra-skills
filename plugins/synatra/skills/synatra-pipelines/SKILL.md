---
name: synatra-pipelines
description: "Manage Synatra lifecycle pipelines and stages over the external REST API — list, create, update, delete pipelines and stages, plus reorder. Use when an agent needs to discover existing pipelines, set up a new staged workflow (e.g. a Software Development pipeline for tasks), or look up stage IDs for assigning tasks to a stage on create/update. Supports --env <workspace> to target a specific workspace."
metadata:
  {
    "openclaw":
      {
        "emoji": "🛤️",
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

# Synatra Lifecycle Pipelines Skill

## Canonical capabilities

<!-- synatra-capability-source -->
At the beginning of every task, canonicalize this skill directory with `pwd -P`, resolve the first existing preflight file from `../shared/synatra-preflight.md` (repository layout) or `../.shared/synatra-preflight.md` (installed plugin layout), and follow it completely before using local workspace state or making an API request. The preflight resolves and exports `SYNATRA_CLI`.

Before any write or delete, show the exact workspace and payload, obtain explicit user approval, and only then add `--confirm yes`. A credential grant or server approval policy never substitutes for that approval.

Run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-pipelines --json` before treating operation support, required permissions, ownership, or transport maturity as factual. Do not maintain a separate endpoint or permission inventory in this skill; prose is only workflow, safety, and interpretation guidance.

Read [references/operations.generated.md](references/operations.generated.md) when selecting an exact operation or constructing a canonical CLI request command.

Read lifecycle pipelines (and their stages) through the Synatra external REST API.

Pipelines model staged workflows for any tracked object type — `task`, `deal`, `contact`, `company`, `lead`, etc. Each pipeline has an ordered set of stages (e.g. `Backlog → Todo → In Progress → In Review → Complete → Cancelled` for a task pipeline). To set a task to a particular stage on create or update, the caller needs both the `lifecyclePipelineId` and the `lifecycleStageId` — this skill is how you discover them.

## Configuration

Credentials resolve via `skills/shared/resolve-env.sh` (env vars → native OS credential store → `~/.config/circeaura/assistant-workspaces.json` → legacy `~/.openclaw/openclaw.json`). macOS uses Keychain with account `<credential-profile>` and service `synatra:<baseUrl>`; Windows uses Credential Manager with target `synatra:<credential-profile>:<baseUrl>`.

After the shared preflight, use `--env <workspace>` to target the selected routing alias. `skills/shared/synatra-env-list.sh` only inspects cached aliases and cannot determine remote access.

## Workspace Targeting

All commands accept `--env <workspace>`:

- Pass the explicitly selected workspace name (for example, `spider`)
- `--env dev`
- `--env circeaurasupport`


## Helper Script

```bash
# Read
skills/synatra-pipelines/scripts/synatra-pipelines.sh --env "$SYNATRA_WORKSPACE" list --object-type task
skills/synatra-pipelines/scripts/synatra-pipelines.sh --env "$SYNATRA_WORKSPACE" get <pipelineId>
skills/synatra-pipelines/scripts/synatra-pipelines.sh --env "$SYNATRA_WORKSPACE" stages <pipelineId>
skills/synatra-pipelines/scripts/synatra-pipelines.sh --env "$SYNATRA_WORKSPACE" stage-id <pipelineId> "In Progress"

# Pipeline write
skills/synatra-pipelines/scripts/synatra-pipelines.sh --env "$SYNATRA_WORKSPACE" --confirm yes create-pipeline \
  --object-type task --name "Software Development" --transition-mode open
skills/synatra-pipelines/scripts/synatra-pipelines.sh --env "$SYNATRA_WORKSPACE" --confirm yes update-pipeline <pipelineId> \
  --name "Software Dev (renamed)" --is-default
skills/synatra-pipelines/scripts/synatra-pipelines.sh --env "$SYNATRA_WORKSPACE" --confirm yes delete-pipeline <pipelineId>

# Stage write
skills/synatra-pipelines/scripts/synatra-pipelines.sh --env "$SYNATRA_WORKSPACE" --confirm yes create-stage <pipelineId> \
  --name "Backlog" --color "#fab"
skills/synatra-pipelines/scripts/synatra-pipelines.sh --env "$SYNATRA_WORKSPACE" --confirm yes update-stage <pipelineId> <stageId> \
  --color "#abc" --closed
skills/synatra-pipelines/scripts/synatra-pipelines.sh --env "$SYNATRA_WORKSPACE" --confirm yes delete-stage <pipelineId> <stageId>
skills/synatra-pipelines/scripts/synatra-pipelines.sh --env "$SYNATRA_WORKSPACE" --confirm yes reorder-stages <pipelineId> \
  <stageId-backlog> <stageId-todo> <stageId-in-progress> <stageId-complete>
```

## Response shape (list)

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "abc-123",
        "name": "Software Development",
        "description": null,
        "objectType": "task",
        "isDefault": false,
        "displayOrder": 0,
        "transitionMode": "open",
        "allowBackwardMoves": true,
        "transitionCount": 0,
        "stages": [
          { "id": "stage-1", "name": "Backlog", "displayOrder": 1, "isClosed": false, "isWon": null, "color": "#yellow", "probability": null, "reservesStock": false },
          { "id": "stage-2", "name": "Todo", "displayOrder": 2, "isClosed": false, "isWon": null, "color": "#grey", "probability": null, "reservesStock": false }
        ]
      }
    ]
  }
}
```


## Common workflow: setting a task's stage

```bash
# 1. Find the pipeline id by name (deterministic — no jq needed)
PIPELINE_ID=$(skills/synatra-pipelines/scripts/synatra-pipelines.sh --env "$SYNATRA_WORKSPACE" list --object-type task \
  | jq -r '.data.items[] | select(.name == "Software Development") | .id')

# 2. Resolve the stage id by name (use the dedicated subcommand, not inline jq)
STAGE_ID=$(skills/synatra-pipelines/scripts/synatra-pipelines.sh --env "$SYNATRA_WORKSPACE" stage-id "$PIPELINE_ID" "In Progress")

# 3. Hand the resolved IDs to `synatra-tasks`, which owns task creation.
# Ask for approval there before issuing the write; this skill does not create tasks.
```

## Notes

- The list endpoint returns full pipelines + stages in a single round trip — prefer it over multiple `get` calls.
- `transitionMode` of a pipeline can be `open` (any stage to any), `sequential` (forward by `displayOrder`), or `explicit` (only allowed transition pairs). For migration writes, `open` is the easiest target.
- A pipeline created via the UI may show `transitionMode: "open"` even if the UI labels it "Open transitions" — semantics are the same.
