---
name: synatra-pipelines
description: "Manage Synatra lifecycle pipelines and stages across tasks, deals, companies, contacts, projects, orders, and invoices. Use when inspecting available lifecycle stages, discovering pipelines, creating or changing a staged workflow, reordering stages, or resolving stage IDs."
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
Follow the shared preflight once per task (`../shared/synatra-preflight.md` or installed `../.shared/synatra-preflight.md`, relative to the real skill directory). Prefer connected MCP. Use the live tool schema (compact: `synatra_search`) and skip CLI setup and discovery.

For writes and resumed tasks, follow `synatra-task-state.md` beside the resolved shared preflight. Reuse explicit authorization already given for the same concrete action; pass `--confirm yes` only when that action is authorized. A credential grant alone is not write authorization.

For CLI access, run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-pipelines --json` once during preflight.

Read [references/operations.generated.md](references/operations.generated.md) for CLI operations and request shapes.

Read lifecycle pipelines (and their stages) through the Synatra external REST API.

Pipelines model staged workflows for any tracked object type — `task`, `deal`, `contact`, `company`, `lead`, etc. Each pipeline has an ordered set of stages (e.g. `Backlog → Todo → In Progress → In Review → Complete → Cancelled` for a task pipeline). To set a record's stage on create or update, resolve `lifecycleStageId` (and `lifecyclePipelineId` when selecting or changing pipelines) with this skill, then pass it to the owning record skill (such as `synatra-tasks`, `synatra-companies`, `synatra-contacts`, `synatra-deals`, or `synatra-leads`).

<!-- mcp:omit -->
## Configuration

Use the shared preflight for credentials and workspace selection. Do not
inspect or edit credential stores directly.

For CLI commands, use `--env <workspace>` to target the selected
routing alias. Do not inspect local configuration to infer remote access.
<!-- /mcp:omit -->


<!-- mcp:omit -->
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

# Phase gates (project pipelines only; needs workspace settings rights)
skills/synatra-pipelines/scripts/synatra-pipelines.sh --env "$SYNATRA_WORKSPACE" --confirm yes update-pipeline <pipelineId> \
  --phase-gate-mode block --phase-gate-signoff phase_owner

# Stage write
skills/synatra-pipelines/scripts/synatra-pipelines.sh --env "$SYNATRA_WORKSPACE" --confirm yes create-stage <pipelineId> \
  --name "Backlog" --color "#fab"
skills/synatra-pipelines/scripts/synatra-pipelines.sh --env "$SYNATRA_WORKSPACE" --confirm yes update-stage <pipelineId> <stageId> \
  --color "#abc" --closed
skills/synatra-pipelines/scripts/synatra-pipelines.sh --env "$SYNATRA_WORKSPACE" --confirm yes delete-stage <pipelineId> <stageId>
skills/synatra-pipelines/scripts/synatra-pipelines.sh --env "$SYNATRA_WORKSPACE" --confirm yes reorder-stages <pipelineId> \
  <stageId-backlog> <stageId-todo> <stageId-in-progress> <stageId-complete>
```
<!-- /mcp:omit -->
<!-- mcp:only
## Calls

Phase gates apply to project pipelines only and need workspace settings rights.

```text
lifecycle_pipelines_list({"objectType":"task"})
lifecycle_pipelines_get({"pipelineId":"PIPELINE-ID"})
lifecycle_pipelines_create({"objectType":"task","name":"Software Development","transitionMode":"open"})
lifecycle_pipelines_update({"pipelineId":"PIPELINE-ID","phaseGateMode":"block","phaseGateSignOff":"phase_owner"})
lifecycle_pipelines_delete({"pipelineId":"PIPELINE-ID"})
lifecycle_stages_create({"pipelineId":"PIPELINE-ID","name":"Backlog","color":"#ffaabb"})
lifecycle_stages_update({"pipelineId":"PIPELINE-ID","stageId":"STAGE-ID","isClosed":true})
lifecycle_stages_delete({"pipelineId":"PIPELINE-ID","stageId":"STAGE-ID"})
lifecycle_stages_reorder({"pipelineId":"PIPELINE-ID","stageOrder":["STAGE-ID-1","STAGE-ID-2","STAGE-ID-3"]})
```
-->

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


<!-- mcp:omit -->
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
<!-- /mcp:omit -->
<!-- mcp:only
## Common workflow: setting a task's stage

1. List the pipelines for `task` and find the pipeline by name. The same response has its stages.
2. Find the stage by name in `stages` and take its `id`.
3. Hand both IDs to `synatra-tasks`, which owns task writes and their approval.
-->

## Phase gates (project pipelines)

A project pipeline can make each phase's **closing milestone** a real sign-off for every project on it. Two independent settings:

- `phaseGateMode`: `off` (default) or `block`. With `block`, a phase's closing milestone cannot be completed while any other task in that phase, subtasks included, is still open. A task in a closed stage that is not a win (for example "Not applicable") counts as finished.
- `phaseGateSignOff`: `any_editor` (default) or `phase_owner`. With `phase_owner`, only the phase owner, or the project owner when the phase has no owner, can complete the closing milestone. Tenant admins always can.

How to use them:

- Read them from `list` or `get`. Project pipelines always report both fields; pipelines for other object types omit them, and sending them on one is refused.
- Turning gates on or off, deleting a gated pipeline, or moving a project to a pipeline with looser gates needs workspace settings rights. A plain lifecycle write key gets a 403. Re-sending the current values alongside other changes is fine.
- Changes apply to every existing project on the pipeline straight away. Confirm the pipeline with the user before changing it.
- Setting up gated projects end to end (closing tasks in a template, phase owners) is covered in `synatra-projects` → Phase gates.

## Stage time limits

`lifecycle.stages.create` and `lifecycle.stages.update` take `slaPolicy`, the
same time limit the web stage editor sets. It replaces the stage's whole
policy; omit it to leave the policy alone, or send `"enabled": false` to switch
it off. Read it back from `list` (`stages[].slaPolicy`).

- `targetDurationMinutes`: the time allowed in the stage (10 days = 14400).
- `breachAction`: `flag_and_escalate` notifies `escalationTargets` (active member
  user ids, or `role:<roleId>`); `flag_only` only flags the record.
- `autoCreateTask` with `taskTemplate`: a task is created when a record enters
  the stage, due `dueOffsetMinutes` later (default: the time limit).

```bash
"$SYNATRA_CLI" request --operation lifecycle.stages.update --env "$SYNATRA_WORKSPACE" --confirm yes --json \
  --input '{"pipelineId":"<pipelineId>","stageId":"<stageId>","slaPolicy":{"enabled":true,"timerMode":"absolute","targetDurationMinutes":14400,"breachAction":"flag_and_escalate","escalationTargets":["<userId>"],"autoCreateTask":true,"taskTemplate":{"title":"Chase pro-forma"}}}'
```

## Notes

- The list endpoint returns full pipelines + stages in a single round trip — prefer it over one read per pipeline.
- `transitionMode` of a pipeline can be `open` (any stage to any), `sequential` (forward by `displayOrder`), or `explicit` (only allowed transition pairs). For migration writes, `open` is the easiest target.
- A pipeline created via the UI may show `transitionMode: "open"` even if the UI labels it "Open transitions" — semantics are the same.
