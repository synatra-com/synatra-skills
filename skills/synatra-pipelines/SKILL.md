---
name: synatra-pipelines
description: "Manage Synatra lifecycle pipelines and stages over the external REST API — list, create, update, delete pipelines and stages, plus reorder. Use when an agent needs to discover existing pipelines, set up a new staged workflow (e.g. a Software Development pipeline for tasks), or look up stage IDs for assigning tasks to a stage on create/update. Supports --env <workspace> to target a specific workspace."
metadata:
  {
    "openclaw":
      {
        "emoji": "🛤️",
        "requires": { "bins": ["curl", "jq"] },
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

Read lifecycle pipelines (and their stages) through the Synatra external REST API.

Pipelines model staged workflows for any tracked object type — `task`, `deal`, `contact`, `company`, `lead`, etc. Each pipeline has an ordered set of stages (e.g. `Backlog → Todo → In Progress → In Review → Complete → Cancelled` for a task pipeline). To set a task to a particular stage on create or update, the caller needs both the `lifecyclePipelineId` and the `lifecycleStageId` — this skill is how you discover them.

## Configuration

Credentials resolve via `skills/shared/resolve-env.sh` (env vars → native OS credential store → `~/.config/circeaura/assistant-workspaces.json` → legacy `~/.openclaw/openclaw.json`). macOS uses Keychain with account `<credential-profile>` and service `synatra:<baseUrl>`; Windows uses Credential Manager with target `synatra:<credential-profile>:<baseUrl>`.

Use `--env <workspace>` to target a configured workspace. Run `skills/shared/synatra-env-list.sh` to inspect configured workspaces.

## Workspace Targeting

All commands accept `--env <workspace>`:

- `spider` by default
- `--env dev`
- `--env circeaurasupport`

## Supported Endpoints

Read:
- `GET /api/v1/synatra/lifecycle-pipelines` — list pipelines + their stages (optional `?objectType=task`)
- `GET /api/v1/synatra/lifecycle-pipelines/:pipelineId` — single pipeline metadata (no stages; use `list` for stages)

Pipeline writes:
- `POST /api/v1/synatra/lifecycle-pipelines` — create
- `PATCH /api/v1/synatra/lifecycle-pipelines/:pipelineId` — update
- `DELETE /api/v1/synatra/lifecycle-pipelines/:pipelineId` — soft-delete (also soft-deletes stages)

Stage writes:
- `POST /api/v1/synatra/lifecycle-pipelines/:pipelineId/stages` — create
- `PATCH /api/v1/synatra/lifecycle-pipelines/:pipelineId/stages/:stageId` — update
- `DELETE /api/v1/synatra/lifecycle-pipelines/:pipelineId/stages/:stageId` — soft-delete (compacts remaining `displayOrder`)
- `POST /api/v1/synatra/lifecycle-pipelines/:pipelineId/stages/reorder` — reorder by stage IDs

## Helper Script

```bash
# Read
skills/synatra-pipelines/scripts/synatra-pipelines.sh list --object-type task
skills/synatra-pipelines/scripts/synatra-pipelines.sh get <pipelineId>
skills/synatra-pipelines/scripts/synatra-pipelines.sh stages <pipelineId>
skills/synatra-pipelines/scripts/synatra-pipelines.sh stage-id <pipelineId> "In Progress"

# Pipeline write
skills/synatra-pipelines/scripts/synatra-pipelines.sh create-pipeline \
  --object-type task --name "Software Development" --transition-mode open
skills/synatra-pipelines/scripts/synatra-pipelines.sh update-pipeline <pipelineId> \
  --name "Software Dev (renamed)" --is-default
skills/synatra-pipelines/scripts/synatra-pipelines.sh delete-pipeline <pipelineId>

# Stage write
skills/synatra-pipelines/scripts/synatra-pipelines.sh create-stage <pipelineId> \
  --name "Backlog" --color "#fab"
skills/synatra-pipelines/scripts/synatra-pipelines.sh update-stage <pipelineId> <stageId> \
  --color "#abc" --closed
skills/synatra-pipelines/scripts/synatra-pipelines.sh delete-stage <pipelineId> <stageId>
skills/synatra-pipelines/scripts/synatra-pipelines.sh reorder-stages <pipelineId> \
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

## Permissions

- Read: `synatra:lifecycle:read`

## Common workflow: setting a task's stage

```bash
# 1. Find the pipeline id by name (deterministic — no jq needed)
PIPELINE_ID=$(skills/synatra-pipelines/scripts/synatra-pipelines.sh list --object-type task \
  | jq -r '.data.items[] | select(.name == "Software Development") | .id')

# 2. Resolve the stage id by name (use the dedicated subcommand, not inline jq)
STAGE_ID=$(skills/synatra-pipelines/scripts/synatra-pipelines.sh stage-id "$PIPELINE_ID" "In Progress")

# 3. Create a task pinned to that stage
skills/synatra-task-write/scripts/synatra-task-write.sh create \
  --title "Reproduce auth bug" \
  --priority high \
  --raw-json "{\"lifecyclePipelineId\": \"$PIPELINE_ID\", \"lifecycleStageId\": \"$STAGE_ID\"}"
```

## Notes

- The list endpoint returns full pipelines + stages in a single round trip — prefer it over multiple `get` calls.
- `transitionMode` of a pipeline can be `open` (any stage to any), `sequential` (forward by `displayOrder`), or `explicit` (only allowed transition pairs). For migration writes, `open` is the easiest target.
- A pipeline created via the UI may show `transitionMode: "open"` even if the UI labels it "Open transitions" — semantics are the same.
