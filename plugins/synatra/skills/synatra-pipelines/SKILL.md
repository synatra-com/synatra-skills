---
name: synatra-pipelines
description: "Manage Synatra lifecycle pipelines and stages across tasks, deals, projects, orders, and invoices. Use when inspecting available lifecycle stages, discovering pipelines, creating or changing a staged workflow, reordering stages, or resolving stage IDs."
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

For writes and resumed tasks, follow `synatra-task-state.md` beside the resolved shared preflight. Reuse explicit authorization already given for the same concrete action; pass `--confirm yes` only when that action is authorized. A credential grant alone is not write authorization.

Run `"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-pipelines --json` before treating operation support, required permissions, ownership, or transport maturity as factual. Do not maintain a separate endpoint or permission inventory in this skill; prose is only workflow, safety, and interpretation guidance.

Read [references/operations.generated.md](references/operations.generated.md) when selecting an exact operation or constructing a canonical CLI request command.

Read lifecycle pipelines (and their stages) through the Synatra external REST API.

Pipelines model staged workflows for any tracked object type — `task`, `deal`, `contact`, `company`, `lead`, etc. Each pipeline has an ordered set of stages (e.g. `Backlog → Todo → In Progress → In Review → Complete → Cancelled` for a task pipeline). To set a task to a particular stage on create or update, the caller needs both the `lifecyclePipelineId` and the `lifecycleStageId` — this skill is how you discover them.

## Configuration

Use the shared preflight for credentials and workspace selection. Do not
inspect or edit credential stores directly.

After the shared preflight, use `--env <workspace>` to target the selected
routing alias. Do not inspect local configuration to infer remote access.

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

- The list endpoint returns full pipelines + stages in a single round trip — prefer it over multiple `get` calls.
- `transitionMode` of a pipeline can be `open` (any stage to any), `sequential` (forward by `displayOrder`), or `explicit` (only allowed transition pairs). For migration writes, `open` is the easiest target.
- A pipeline created via the UI may show `transitionMode: "open"` even if the UI labels it "Open transitions" — semantics are the same.
