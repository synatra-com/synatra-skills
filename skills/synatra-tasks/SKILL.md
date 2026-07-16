---
name: synatra-tasks
description: "Query and manage Synatra tasks, project-phase assignments, milestones, projects, subtasks, and comments. Read operations: list, get, subtasks, comments, projects. Write operations (require --confirm yes): create, update, complete, delete. Use when a user asks about tasks, project phases, milestones, project status, sprint or label scope, what's due, task details, subtasks, or comments — or wants to file, edit, complete, or remove a task. Supports filtering by project, phase, task type, sprint, exact label, status, assignee, priority, and date range. Use --env <workspace> to target a specific workspace (e.g., --env dev)."
metadata:
  {
    "openclaw":
      {
        "emoji": "📋",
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

# Synatra Tasks Skill

Query and manage tasks, projects, subtasks, and comments in Synatra through the HTTP API. Supports both **read** operations (list/get/subtasks/comments/projects) and **write** operations (create/update/complete/delete) — writes require explicit `--confirm yes` and the workspace's API key must hold the matching `tasks.create` / `tasks.update` / `tasks.complete` / `tasks.delete` operation scope. Reads only need `tasks.read`.

## Configuration

Credentials resolve via `skills/shared/resolve-env.sh` (env vars → native OS credential store → `~/.config/circeaura/assistant-workspaces.json` → legacy `~/.openclaw/openclaw.json`). macOS uses Keychain with account `<credential-profile>` and service `synatra:<baseUrl>`; Windows uses Credential Manager with target `synatra:<credential-profile>:<baseUrl>`.

Use `--env <workspace>` to target a configured workspace. Run `skills/shared/synatra-env-list.sh` to inspect configured workspaces.

## Resolve People Before Assignment

When the user names an assignee, reporter, or reviewer instead of supplying a canonical user ID, use `synatra-directory` in the same workspace first. Pass its selected `userId` as `ownerId`, `reporterId`, or `reviewerId`. Require a unique active match; never guess between duplicate names, and verify the selected ID after the write.

## Workspace Targeting

All commands accept `--env <workspace>` to target a specific workspace:

- **spider** (default, no flag needed) — SpiderGroup production workspace
- `--env dev` — James's development workspace
- `--env circeaurasupport` — CirceAura Support production workspace

Each workspace has its own API key in the shared assistant workspace config.

### When to Use Which Workspace

- **spider** (default): Real tasks and projects for daily work. Use for all normal operations.
- **dev** (`--env dev`): Testing new features, development verification, CI checks. Use when the user asks to "test on dev" or "check the dev workspace".

## Helper Script

Use the bundled script for common operations:

```bash
# List all tasks (production)
skills/synatra-tasks/scripts/synatra-tasks.sh list

# List open tasks in a project
skills/synatra-tasks/scripts/synatra-tasks.sh list --project c6a0a128-0c43-4e9f-b95a-5f5f3747c267 --open

# List all tasks in a sprint or with an exact label
skills/synatra-tasks/scripts/synatra-tasks.sh list --sprint sprint-uuid
skills/synatra-tasks/scripts/synatra-tasks.sh list --label "customer escalation"

# List tasks in one project phase, or list only milestones
skills/synatra-tasks/scripts/synatra-tasks.sh list --project PROJECT-ID --phase PHASE-ID
skills/synatra-tasks/scripts/synatra-tasks.sh list --project PROJECT-ID --task-type milestone

# List high priority tasks on dev
skills/synatra-tasks/scripts/synatra-tasks.sh --env dev list --priority high

# Get task details (UUID from list output, or entity number e.g. TASK-0345)
skills/synatra-tasks/scripts/synatra-tasks.sh get f7388c6a-c718-4584-bfe3-c5b6b4a8fe41
skills/synatra-tasks/scripts/synatra-tasks.sh get TASK-0345

# Get subtasks
skills/synatra-tasks/scripts/synatra-tasks.sh subtasks f7388c6a-c718-4584-bfe3-c5b6b4a8fe41

# Get comments
skills/synatra-tasks/scripts/synatra-tasks.sh comments f7388c6a-c718-4584-bfe3-c5b6b4a8fe41

# List projects
skills/synatra-tasks/scripts/synatra-tasks.sh projects

# Create a task (requires --confirm yes; --project is required)
skills/synatra-tasks/scripts/synatra-tasks.sh create \
  --project c6a0a128-0c43-4e9f-b95a-5f5f3747c267 \
  --phase PHASE-ID \
  --title "Fix mailbox webhook renewal" \
  --priority high \
  --confirm yes

# Update fields on a task (PATCH; only the provided fields change)
skills/synatra-tasks/scripts/synatra-tasks.sh update f7388c6a-c718-4584-bfe3-c5b6b4a8fe41 \
  --priority medium --confirm yes

# Assign a task to a sprint (or remove it with --clear-sprint)
skills/synatra-tasks/scripts/synatra-tasks.sh update f7388c6a-c718-4584-bfe3-c5b6b4a8fe41 \
  --sprint sprint-uuid --confirm yes

# Move a task into a phase (or leave it unphased)
skills/synatra-tasks/scripts/synatra-tasks.sh update TASK-UUID \
  --phase PHASE-ID --confirm yes
skills/synatra-tasks/scripts/synatra-tasks.sh update TASK-UUID \
  --clear-phase --confirm yes

# Mark a task complete (sets completedAt + auto-moves it to the Completed stage)
skills/synatra-tasks/scripts/synatra-tasks.sh complete f7388c6a-c718-4584-bfe3-c5b6b4a8fe41 \
  --confirm yes

# Delete a task (soft-delete via the API)
skills/synatra-tasks/scripts/synatra-tasks.sh delete f7388c6a-c718-4584-bfe3-c5b6b4a8fe41 \
  --confirm yes
```

## Operations

### List Projects

Query projects with optional filters:

```bash
curl -s -H "Authorization: Bearer $SYNATRA_API_KEY" \
  "${SYNATRA_BASE_URL:-https://convex-actions.circeaura.com}/api/v1/synatra/projects" | jq .
```

#### Project Filter Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `ownerId` | string | Filter by owner |
| `contactId` | string | Filter by linked contact |
| `contactIdIsEmpty` | boolean | Filter to projects with/without a linked contact |
| `companyId` | string | Filter by linked company |
| `companyIdIsEmpty` | boolean | Filter to projects with/without a linked company |
| `dealId` | string | Filter by linked deal |
| `dealIdIsEmpty` | boolean | Filter to projects with/without a linked deal |
| `parentProjectId` | string | Filter by parent project |
| `parentProjectIdIsEmpty` | boolean | Filter to root/child projects |
| `lifecyclePipelineId` | string | Filter by lifecycle pipeline |
| `lifecycleStageId` | string | Filter by lifecycle stage |
| `searchTerm` | string | Search project text |
| `sortBy` | string | Sort field |
| `sortOrder` | string | Sort direction, `asc` or `desc` |
| `limit` | number | Max results |
| `offset` | number | Pagination offset |

### List Tasks

Query tasks with optional filters:

```bash
curl -s -H "Authorization: Bearer $SYNATRA_API_KEY" \
  "${SYNATRA_BASE_URL:-https://convex-actions.circeaura.com}/api/v1/synatra/tasks?limit=20" | jq .
```

#### Task Filter Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `projectId` | string | Filter by project ID |
| `projectIdIsEmpty` | boolean | Filter to tasks with/without a project |
| `phaseId` | string | Filter by project phase ID |
| `taskType` | string | Filter by `task` or `milestone` |
| `includeSubtasks` | boolean | Include subtasks in the result |
| `ownerId` | string | Filter by assignee (owner) |
| `reporterId` | string | Filter by reporter |
| `reviewerId` | string | Filter by reviewer |
| `category` | string | Filter by category |
| `priority` | string | Filter by priority (e.g., `high`, `medium`, `low`) |
| `sprintId` | string | Filter by sprint |
| `parentTaskId` | string | Filter by parent task |
| `lifecyclePipelineId` | string | Filter by lifecycle pipeline ID |
| `lifecycleStageId` | string | Filter by status/stage ID |
| `isClosed` | boolean | Filter by closed state. Use `false` for open tasks, `true` for closed tasks. |
| `contactId` | string | Filter by contact |
| `companyId` | string | Filter by company |
| `dealId` | string | Filter by deal |
| `leadId` | string | Filter by lead |
| `dueBefore` | string | ISO date string |
| `dueAfter` | string | ISO date string |
| `label` | string | Exact label match (case-insensitive) |
| `searchTerm` | string | Search in title/description |
| `sortBy` | string | Sort field, e.g. `updatedAt`, `dueDate`, `projectOrder` |
| `sortOrder` | string | Sort direction, `asc` or `desc` |
| `limit` | number | Max results (default: 50) |
| `offset` | number | Pagination offset |

#### Example: High priority tasks due this week

```bash
curl -s -H "Authorization: Bearer $SYNATRA_API_KEY" \
  "${SYNATRA_BASE_URL:-https://convex-actions.circeaura.com}/api/v1/synatra/tasks?priority=high&limit=10" | jq '.items[] | {id, title, priority, dueDate}'
```

### Get Task Details

Retrieve a single task by its UUID **or** its entity number (e.g. `TASK-0345`), with full details:

```bash
curl -s -H "Authorization: Bearer $SYNATRA_API_KEY" \
  "${SYNATRA_BASE_URL:-https://convex-actions.circeaura.com}/api/v1/synatra/tasks/{id-or-number}" | jq .
```

**Note:** On read endpoints (`get`, `subtasks`, `comments`) the `{id-or-number}` path segment accepts either the task's `id` field (UUID) or its `taskId` field (the `TASK-####` entity number) — so you can look a task up directly by its number without listing first. **Write endpoints (update/complete/delete) still require the UUID `id`.**

The response includes all task fields: title, description, project, priority, owner, dates, dependencies, acceptance criteria, labels, tags, and more.

### Get Subtasks

Retrieve all subtasks for a parent task:

```bash
curl -s -H "Authorization: Bearer $SYNATRA_API_KEY" \
  "${SYNATRA_BASE_URL:-https://convex-actions.circeaura.com}/api/v1/synatra/tasks/{id-or-number}/subtasks" | jq .
```

**Note:** The path segment accepts either the task's `id` (UUID) or its `taskId` entity number (e.g. `TASK-0345`).

Returns array of subtasks with: id, taskId, title, lifecycleStageId, priority, ownerId, dueDate, completedAt.

### Get Task Comments

Retrieve all comments on a task:

```bash
curl -s -H "Authorization: Bearer $SYNATRA_API_KEY" \
  "${SYNATRA_BASE_URL:-https://convex-actions.circeaura.com}/api/v1/synatra/tasks/{id-or-number}/comments" | jq .
```

**Note:** The path segment accepts either the task's `id` (UUID) or its `taskId` entity number (e.g. `TASK-0345`).

Returns array of comments with: id, commentId, author, content, type, metadata, createdAt, updatedAt.

### Create Task

`POST /api/v1/synatra/tasks` — create one task. Requires `tasks.create` on the API key.

Required field: `title`. Common optional fields: `projectId`, `phaseId`, `taskType`, `description`, `priority`, `category`, `lifecyclePipelineId`, `lifecycleStageId`, `ownerId`, `reporterId`, `reviewerId`, `dueDate`, `startDate`, `reminderAt`, `estimatedHours`, `parentTaskId`, `contactId`, `companyId`, `dealId`, `leadId`, `labels`, `tags`, `dependencies`, `blocks`, `acceptanceCriteria`. Pass `{ "tasks": [ ... ] }` to bulk-create.

```bash
curl -s -H "Authorization: Bearer $SYNATRA_API_KEY" -H "Content-Type: application/json" \
  -X POST "${SYNATRA_BASE_URL:-https://convex-actions.circeaura.com}/api/v1/synatra/tasks" \
  --data '{
    "title": "Fix mailbox webhook renewal",
    "projectId": "c6a0a128-0c43-4e9f-b95a-5f5f3747c267",
    "priority": "high"
  }' | jq .
```

Returns the created task (or, for bulk, the per-item results keyed by `clientRef`).

### Update Task

`PATCH /api/v1/synatra/tasks/{uuid}` — partial update. Only the fields you send change; omit `completedAt` to leave completion state alone. Set `phaseId` or `sprintId` to an ID to assign it, or to `null` to remove that assignment. `taskType` accepts `task` or `milestone`. Requires `tasks.update` on the API key.

```bash
curl -s -H "Authorization: Bearer $SYNATRA_API_KEY" -H "Content-Type: application/json" \
  -X PATCH "${SYNATRA_BASE_URL:-https://convex-actions.circeaura.com}/api/v1/synatra/tasks/{uuid}" \
  --data '{ "priority": "medium", "dueDate": "2026-06-30" }' | jq .
```

Using the helper:

```bash
skills/synatra-tasks/scripts/synatra-tasks.sh update {taskUuid} \
  --sprint {sprintId} --confirm yes
skills/synatra-tasks/scripts/synatra-tasks.sh update {taskUuid} \
  --clear-sprint --confirm yes
```

## Project Phases, Milestones, Stages, and Sprints

These fields represent different concepts:

- `phaseId` places a task inside an ordered phase of its project; subtasks inherit their parent's project and phase scope.
- `taskType` is `task` or `milestone`. A milestone is a top-level checkpoint and cannot be a subtask.
- `lifecycleStageId` is workflow status, such as Planned, Active, Blocked, Complete, or Archived. It is not a phase ID.
- `sprintId` is a time-box assignment and is independent of project phase.

New projects normally start with a **Planning** phase and a canonical **Planning complete** milestone. Older projects can legitimately have unphased tasks. Before assigning work, use the `synatra-projects` skill's `phases PROJECT-ID` command to resolve a real phase ID; never infer one from the phase name.

Assigning `phaseId` requires a matching `projectId`, and the phase must belong to that project. A subtask inherits project context from its parent and cannot be a milestone. The canonical closing milestone is managed with the phase; ordinary task updates must not be used to move it to another project/phase, convert it to a task, or make it a subtask.

Use `--phase PHASE-ID` and `--task-type task|milestone` on create/update. Use `--clear-phase` on update to leave an ordinary task unphased. Use `list --phase PHASE-ID` or `list --task-type milestone` to inspect the resulting scope.

### Complete Task

`POST /api/v1/synatra/tasks/{uuid}/complete` — sets `completedAt` to now and auto-moves the task to the **Completed** stage of its task pipeline (via the `completedAt → stage` bridge in `tasks.commands.ts`). Requires `tasks.complete` on the API key.

```bash
curl -s -H "Authorization: Bearer $SYNATRA_API_KEY" -H "Content-Type: application/json" \
  -X POST "${SYNATRA_BASE_URL:-https://convex-actions.circeaura.com}/api/v1/synatra/tasks/{uuid}/complete" \
  --data '{}' | jq .
```

To **re-open** a completed task instead of completing it, use the update endpoint with `{ "completedAt": null }`.

### Delete Task

`DELETE /api/v1/synatra/tasks/{uuid}` — soft-deletes the task. Requires `tasks.delete` on the API key.

```bash
curl -s -H "Authorization: Bearer $SYNATRA_API_KEY" \
  -X DELETE "${SYNATRA_BASE_URL:-https://convex-actions.circeaura.com}/api/v1/synatra/tasks/{uuid}"
```

## Pagination

For large result sets, use `limit` and `offset`:

```bash
# First page
curl -s -H "Authorization: Bearer $SYNATRA_API_KEY" \
  "${SYNATRA_BASE_URL:-https://convex-actions.circeaura.com}/api/v1/synatra/tasks?limit=50&offset=0" | jq '.items'

# Second page
curl -s -H "Authorization: Bearer $SYNATRA_API_KEY" \
  "${SYNATRA_BASE_URL:-https://convex-actions.circeaura.com}/api/v1/synatra/tasks?limit=50&offset=50" | jq '.items'
```

The response includes `totalCount` for calculating total pages.

## Common Use Cases

### "What tasks do I have due today?"

```bash
TODAY=$(date +%Y-%m-%d)
curl -s -H "Authorization: Bearer $SYNATRA_API_KEY" \
  "${SYNATRA_BASE_URL:-https://convex-actions.circeaura.com}/api/v1/synatra/tasks?dueBefore=${TODAY}T23:59:59Z&limit=20" | jq '.items[] | {id, title, dueDate, priority}'
```

### "Show me all tasks in project X"

```bash
curl -s -H "Authorization: Bearer $SYNATRA_API_KEY" \
  "${SYNATRA_BASE_URL:-https://convex-actions.circeaura.com}/api/v1/synatra/tasks?projectId={projectId}&isClosed=false&limit=50" | jq '.items[] | {id, taskId, title, status: .lifecycleStageId, isClosed}'
```

Using the helper:

```bash
skills/synatra-tasks/scripts/synatra-tasks.sh list --project {projectId} --open --limit 50
```

### "Get the full details and comments for a task"

```bash
# First, find the task UUID by listing tasks
curl -s -H "Authorization: Bearer $SYNATRA_API_KEY" \
  "${SYNATRA_BASE_URL:-https://convex-actions.circeaura.com}/api/v1/synatra/tasks?searchTerm=task+title&limit=5" | jq '.items[] | {id, taskId, title}'

# Then use the UUID (id field) for detailed operations
TASK_UUID="f7388c6a-c718-4584-bfe3-c5b6b4a8fe41"

# Get task details
curl -s -H "Authorization: Bearer $SYNATRA_API_KEY" \
  "${SYNATRA_BASE_URL:-https://convex-actions.circeaura.com}/api/v1/synatra/tasks/${TASK_UUID}" | jq .

# Get comments
curl -s -H "Authorization: Bearer $SYNATRA_API_KEY" \
  "${SYNATRA_BASE_URL:-https://convex-actions.circeaura.com}/api/v1/synatra/tasks/${TASK_UUID}/comments" | jq .

# Get subtasks
curl -s -H "Authorization: Bearer $SYNATRA_API_KEY" \
  "${SYNATRA_BASE_URL:-https://convex-actions.circeaura.com}/api/v1/synatra/tasks/${TASK_UUID}/subtasks" | jq .
```

## Error Handling

All endpoints return standard HTTP status codes:

- `200` — Success
- `400` — Bad Request (invalid parameters)
- `401` — Unauthorized (missing or invalid API key)
- `403` — Forbidden (API key lacks required permission)
- `404` — Not Found (resource doesn't exist)
- `500` — Internal Server Error

Error responses have format:

```json
{
  "error": {
    "code": "AUTHORIZATION_DENIED",
    "message": "API key does not have permission: synatra:tasks:read"
  }
}
```

## Write Safety

Read commands (`list`, `get`, `subtasks`, `comments`, `projects`) run unguarded. **Write commands (`create`, `update`, `complete`, `delete`) require `--confirm yes`** — without it the script exits with an error. The wrapper does not gate by environment, so the default `--env spider` (production) accepts writes once `--confirm yes` is passed; pair with `--env dev` when you only want to exercise the dev workspace.

When an agent acts on the user's behalf, follow the established pattern in this repo: confirm the write target explicitly with the user before invoking, then verify with a follow-up `get` that the change landed (stage / completedAt / fields).

For task file workflows, pair this skill with `synatra-attachments` to list/upload/download task attachments. To inspect or move task pipeline stages directly, use `synatra-pipelines`.
