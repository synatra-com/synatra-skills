#!/bin/bash
#
# Synatra Tasks CLI Helper
#
# A convenience script for querying and managing Synatra tasks, projects,
# subtasks, and comments. Read commands run unguarded; write commands (create,
# update, complete, delete) require --confirm yes. Supports multi-workspace
# targeting via --env flag.
#

set -euo pipefail

# Source shared env resolver in a way that works on Lumen and from local consumer views
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
SCRIPT_DIR_PHYSICAL="$(cd "$(dirname "$0")" && pwd -P)"
REPO_ROOT="$(cd "${SCRIPT_DIR_PHYSICAL}/../../.." && pwd -P)"

RESOLVE_ENV_CANDIDATES=(
  "${SCRIPT_DIR_PHYSICAL}/../../shared/resolve-env.sh"
  "${REPO_ROOT}/skills/shared/resolve-env.sh"
  "${SCRIPT_DIR}/../../shared/resolve-env.sh"
  "${REPO_ROOT}/openclaw-skills/shared/resolve-env.sh"
)

RESOLVE_ENV_SH=""
for candidate in "${RESOLVE_ENV_CANDIDATES[@]}"; do
  if [[ -f "${candidate}" ]]; then
    RESOLVE_ENV_SH="${candidate}"
    break
  fi
done

if [[ -z "${RESOLVE_ENV_SH}" ]]; then
  echo "Error: could not find resolve-env.sh from ${SCRIPT_DIR}" >&2
  exit 1
fi

source "${RESOLVE_ENV_SH}"

# Extract --env flag before any other arg parsing
eval "$(extract_env_flag "$@")"

# The shared resolver selects the dedicated CLI for every compatible
# catalog-backed request and activates the legacy transport only for a route
# that cannot be resolved locally.
resolve_synatra_env "$ENV_ARG"

# Handle help early before requiring API key
if [[ "${1:-}" == "-h" ]] || [[ "${1:-}" == "--help" ]] || [[ "${1:-}" == "help" ]]; then
  cat << 'USAGE'
Synatra Tasks CLI

Usage: synatra-tasks.sh [--env <workspace>] <command> [options]

Commands (read):
  list              List tasks with optional filters
  get <id|number>   Get full task details (UUID from list, or entity number e.g. TASK-0345)
  subtasks <id|number>  Get subtasks for a task (UUID or entity number)
  comments <id|number>  Get comments for a task (UUID or entity number)
  projects          List projects

Commands (write — require --confirm yes):
  create            Create a task (--project + --title required)
  update <uuid>     Patch fields on an existing task
  complete <uuid>   Mark a task complete (also moves it to Completed stage)
  delete <uuid>     Soft-delete a task

Global Options:
  --env <env>          Target workspace/credential profile (e.g., spider-production, spider-staging, dev)

List Options:
  --project <id>       Filter by project ID
  --phase <id>         Filter by project phase ID
  --task-type <value>  Filter by task type (task|milestone)
  --project-empty      Filter to tasks without a project
  --project-not-empty  Filter to tasks with a project
  --owner <id>         Filter by owner/assignee ID
  --reporter <id>      Filter by reporter ID
  --reviewer <id>      Filter by reviewer ID
  --priority <value>   Filter by priority (high, medium, low)
  --status <id>        Filter by lifecycle stage ID
  --pipeline <id>      Filter by lifecycle pipeline ID
  --open               Filter to open tasks (isClosed=false)
  --closed             Filter to closed tasks (isClosed=true)
  --is-closed <bool>   Filter by closed state (true|false)
  --category <value>   Filter by category
  --parent-task <id>   Filter by parent task ID
  --sprint <id>        Filter by sprint ID
  --label <value>      Filter by exact label (case-insensitive)
  --contact <id>       Filter by contact ID
  --company <id>       Filter by company ID
  --deal <id>          Filter by deal ID
  --lead <id>          Filter by lead ID
  --due-before <date>  Filter by due date (ISO format)
  --due-after <date>   Filter by due date (ISO format)
  --search <term>      Search in title/description
  --include-subtasks   Include subtasks in the result
  --sort-by <field>    Sort field (e.g., updatedAt, dueDate, projectOrder)
  --sort-order <dir>   Sort direction (asc|desc)
  --limit <n>          Max results (default: 50)
  --offset <n>         Pagination offset (default: 0)

Project List Options (`projects` command):
  --owner-id <id>      Filter by project owner
  --contact-id <id>    Filter by linked contact
  --contact-empty | --contact-not-empty
  --company-id <id>    Filter by linked company
  --company-empty | --company-not-empty
  --deal-id <id>       Filter by linked deal
  --deal-empty | --deal-not-empty
  --parent-project-id <id>
  --parent-empty | --parent-not-empty
  --pipeline-id <id>   Filter by lifecycle pipeline
  --stage-id <id>      Filter by lifecycle stage
  --search <term>
  --sort-by <field>
  --sort-order <asc|desc>
  --limit <n>
  --offset <n>

Write Options (create / update):
  --title <s>          Task title (required for create)
  --description <s>    Task description
  --project <id>       projectId (required for create)
  --phase <id>         Assign the task to a project phase
  --clear-phase        Remove the task from its phase (update only)
  --task-type <value>  task | milestone
  --priority <v>       high | medium | low
  --status <id>        lifecycleStageId (task pipeline)
  --pipeline <id>      lifecyclePipelineId
  --owner-id <id>      Assignee
  --reporter-id <id>   Reporter
  --due-date <iso>     Due date (YYYY-MM-DD or ISO)
  --start-date <iso>   Start date
  --category <v>       Category
  --parent-task-id <id> Parent task (for subtasks)
  --sprint <id>        Assign the task to a sprint
  --clear-sprint       Remove the task from its sprint (update only)
  --contact-id <id>    Linked contact
  --company-id <id>    Linked company
  --deal-id <id>       Linked deal
  --lead-id <id>       Linked lead
  --confirm yes        REQUIRED for create / update / complete / delete

Workspace Config:
  API keys resolve from env vars, the native OS credential store, assistant-workspaces.json, or legacy OpenClaw config. macOS uses Keychain; Windows uses Credential Manager.
  Fallback env vars:
    SYNATRA_API_KEY / SYNATRA_BASE_URL (production)
    SYNATRA_DEV_API_KEY / SYNATRA_DEV_BASE_URL (dev)

Examples:
  # List all tasks
  synatra-tasks.sh list

  # List high priority tasks on dev
  synatra-tasks.sh --env dev list --priority high

  # Get task details (UUID from list output, or entity number e.g. TASK-0345)
  synatra-tasks.sh get f7388c6a-c718-4584-bfe3-c5b6b4a8fe41

  # Create a task in a project
  synatra-tasks.sh create --project <projectUuid> --title "Fix webhook" --priority high --confirm yes

  # Update priority + due date
  synatra-tasks.sh update <taskUuid> --priority medium --due-date 2026-06-30 --confirm yes

  # Mark complete (moves to Completed stage)
  synatra-tasks.sh complete <taskUuid> --confirm yes

  # Soft-delete
  synatra-tasks.sh delete <taskUuid> --confirm yes
USAGE
  exit 0
fi

if [[ "$SYNATRA_USE_DEDICATED_CLI" -eq 0 && -z "$API_KEY" ]]; then
  echo "Error: No API key found for workspace '${SYNATRA_ENV}'. Check the native OS credential store, assistant workspace config, or run skills/shared/synatra-env-list.sh" >&2
  exit 1
fi

# Check for required tools
if [[ "$SYNATRA_USE_DEDICATED_CLI" -eq 0 ]] && ! command -v curl &> /dev/null; then
  echo "Error: synatra_curl is required" >&2
  exit 1
fi

if ! command -v jq &> /dev/null; then
  echo "Error: jq is required" >&2
  exit 1
fi

# Common curl options
CURL_OPTS=(-s -H "Authorization: Bearer $API_KEY" -H "Content-Type: application/json")

# Show active workspace for non-default
ENV_PREFIX=$(print_env_prefix)

usage() {
  cat << EOF
Synatra Tasks CLI

Usage: $(basename "$0") [--env <workspace>] <command> [options]

Commands (read):
  list              List tasks with optional filters
  get <id|number>   Get full task details (UUID from list, or entity number e.g. TASK-0345)
  subtasks <id|number>  Get subtasks for a task (UUID or entity number)
  comments <id|number>  Get comments for a task (UUID or entity number)
  projects          List projects

Commands (write — require --confirm yes):
  create            Create a task (--project + --title required)
  update <uuid>     Patch fields on an existing task
  complete <uuid>   Mark a task complete (also moves it to Completed stage)
  delete <uuid>     Soft-delete a task

Global Options:
  --env <env>          Target workspace/credential profile (e.g., spider-production, spider-staging, dev)

List Options:
  --project <id>       Filter by project ID
  --phase <id>         Filter by project phase ID
  --task-type <value>  Filter by task type (task|milestone)
  --project-empty      Filter to tasks without a project
  --project-not-empty  Filter to tasks with a project
  --owner <id>         Filter by owner/assignee ID
  --reporter <id>      Filter by reporter ID
  --reviewer <id>      Filter by reviewer ID
  --priority <value>   Filter by priority (high, medium, low)
  --status <id>        Filter by lifecycle stage ID
  --pipeline <id>      Filter by lifecycle pipeline ID
  --open               Filter to open tasks (isClosed=false)
  --closed             Filter to closed tasks (isClosed=true)
  --is-closed <bool>   Filter by closed state (true|false)
  --category <value>   Filter by category
  --parent-task <id>   Filter by parent task ID
  --sprint <id>        Filter by sprint ID
  --label <value>      Filter by exact label (case-insensitive)
  --contact <id>       Filter by contact ID
  --company <id>       Filter by company ID
  --deal <id>          Filter by deal ID
  --lead <id>          Filter by lead ID
  --due-before <date>  Filter by due date (ISO format)
  --due-after <date>   Filter by due date (ISO format)
  --search <term>      Search in title/description
  --include-subtasks   Include subtasks in the result
  --sort-by <field>    Sort field (e.g., updatedAt, dueDate, projectOrder)
  --sort-order <dir>   Sort direction (asc|desc)
  --limit <n>          Max results (default: 50)
  --offset <n>         Pagination offset (default: 0)

Project List Options (`projects` command):
  --owner-id <id>      Filter by project owner
  --contact-id <id>    Filter by linked contact
  --contact-empty | --contact-not-empty
  --company-id <id>    Filter by linked company
  --company-empty | --company-not-empty
  --deal-id <id>       Filter by linked deal
  --deal-empty | --deal-not-empty
  --parent-project-id <id>
  --parent-empty | --parent-not-empty
  --pipeline-id <id>   Filter by lifecycle pipeline
  --stage-id <id>      Filter by lifecycle stage
  --search <term>
  --sort-by <field>
  --sort-order <asc|desc>
  --limit <n>
  --offset <n>

Write Options (create / update):
  --title <s>          Task title (required for create)
  --description <s>    Task description
  --project <id>       projectId (required for create)
  --phase <id>         Assign the task to a project phase
  --clear-phase        Remove the task from its phase (update only)
  --task-type <value>  task | milestone
  --priority <v>       high | medium | low
  --status <id>        lifecycleStageId
  --pipeline <id>      lifecyclePipelineId
  --owner-id <id>      Assignee
  --reporter-id <id>   Reporter
  --due-date <iso>     Due date (YYYY-MM-DD or ISO)
  --start-date <iso>   Start date
  --category <v>       Category
  --parent-task-id <id>  Parent task (for subtasks)
  --sprint <id>        Assign the task to a sprint
  --clear-sprint       Remove the task from its sprint (update only)
  --contact-id <id>    Linked contact
  --company-id <id>    Linked company
  --deal-id <id>       Linked deal
  --lead-id <id>       Linked lead
  --confirm yes        REQUIRED for create / update / complete / delete

Examples:
  # List all tasks
  $(basename "$0") list

  # List high priority tasks on dev
  $(basename "$0") --env dev list --priority high

  # Get task details (UUID from list output, or entity number e.g. TASK-0345)
  $(basename "$0") get f7388c6a-c718-4584-bfe3-c5b6b4a8fe41

  # Get subtasks and comments
  $(basename "$0") subtasks f7388c6a-c718-4584-bfe3-c5b6b4a8fe41
  $(basename "$0") comments f7388c6a-c718-4584-bfe3-c5b6b4a8fe41

  # List active projects
  $(basename "$0") projects

  # Create a task in a project
  $(basename "$0") create --project <projectUuid> --title "Fix webhook" --priority high --confirm yes

  # Patch a task
  $(basename "$0") update <taskUuid> --priority medium --due-date 2026-06-30 --confirm yes

  # Mark complete (moves to Completed stage)
  $(basename "$0") complete <taskUuid> --confirm yes

  # Soft-delete
  $(basename "$0") delete <taskUuid> --confirm yes
EOF
}

build_query_string() {
  local query=""
  local first=1

  add_param() {
    local key="$1"
    local value="$2"
    if [[ -n "$value" ]]; then
      if [[ $first -eq 1 ]]; then
        query="?${key}=$(printf '%s' "$value" | jq -sRr @uri)"
        first=0
      else
        query+="&${key}=$(printf '%s' "$value" | jq -sRr @uri)"
      fi
    fi
  }

  # Parse options
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --project) add_param "projectId" "$2"; shift 2 ;;
      --phase) add_param "phaseId" "$2"; shift 2 ;;
      --task-type) add_param "taskType" "$2"; shift 2 ;;
      --project-empty) add_param "projectIdIsEmpty" "true"; shift ;;
      --project-not-empty) add_param "projectIdIsEmpty" "false"; shift ;;
      --owner) add_param "ownerId" "$2"; shift 2 ;;
      --reporter) add_param "reporterId" "$2"; shift 2 ;;
      --reviewer) add_param "reviewerId" "$2"; shift 2 ;;
      --priority) add_param "priority" "$2"; shift 2 ;;
      --status) add_param "lifecycleStageId" "$2"; shift 2 ;;
      --pipeline) add_param "lifecyclePipelineId" "$2"; shift 2 ;;
      --open) add_param "isClosed" "false"; shift ;;
      --closed) add_param "isClosed" "true"; shift ;;
      --is-closed) add_param "isClosed" "$2"; shift 2 ;;
      --category) add_param "category" "$2"; shift 2 ;;
      --parent-task) add_param "parentTaskId" "$2"; shift 2 ;;
      --sprint) add_param "sprintId" "$2"; shift 2 ;;
      --label) add_param "label" "$2"; shift 2 ;;
      --contact) add_param "contactId" "$2"; shift 2 ;;
      --company) add_param "companyId" "$2"; shift 2 ;;
      --deal) add_param "dealId" "$2"; shift 2 ;;
      --lead) add_param "leadId" "$2"; shift 2 ;;
      --due-before) add_param "dueBefore" "$2"; shift 2 ;;
      --due-after) add_param "dueAfter" "$2"; shift 2 ;;
      --search) add_param "searchTerm" "$2"; shift 2 ;;
      --include-subtasks) add_param "includeSubtasks" "true"; shift ;;
      --sort-by) add_param "sortBy" "$2"; shift 2 ;;
      --sort-order) add_param "sortOrder" "$2"; shift 2 ;;
      --limit) add_param "limit" "$2"; shift 2 ;;
      --offset) add_param "offset" "$2"; shift 2 ;;
      *) shift ;;
    esac
  done

  echo "$query"
}

build_task_query_json() {
  local json='{}'
  add_json_param() {
    json=$(printf '%s' "$json" | jq -c --arg key "$1" --arg value "$2" '. + {($key): $value}')
  }
  add_json_boolean() {
    [[ "$2" == "true" || "$2" == "false" ]] || { echo "Error: $1 must be true or false" >&2; exit 1; }
    json=$(printf '%s' "$json" | jq -c --arg key "$1" --argjson value "$2" '. + {($key): $value}')
  }
  add_json_number() {
    [[ "$2" =~ ^[0-9]+$ ]] || { echo "Error: $1 must be a non-negative integer" >&2; exit 1; }
    json=$(printf '%s' "$json" | jq -c --arg key "$1" --argjson value "$2" '. + {($key): $value}')
  }

  while [[ $# -gt 0 ]]; do
    case "$1" in
      --project) add_json_param "projectId" "$2"; shift 2 ;;
      --phase) add_json_param "phaseId" "$2"; shift 2 ;;
      --task-type) add_json_param "taskType" "$2"; shift 2 ;;
      --project-empty) add_json_boolean "projectIdIsEmpty" "true"; shift ;;
      --project-not-empty) add_json_boolean "projectIdIsEmpty" "false"; shift ;;
      --owner) add_json_param "ownerId" "$2"; shift 2 ;;
      --reporter) add_json_param "reporterId" "$2"; shift 2 ;;
      --reviewer) add_json_param "reviewerId" "$2"; shift 2 ;;
      --priority) add_json_param "priority" "$2"; shift 2 ;;
      --status) add_json_param "lifecycleStageId" "$2"; shift 2 ;;
      --pipeline) add_json_param "lifecyclePipelineId" "$2"; shift 2 ;;
      --open) add_json_boolean "isClosed" "false"; shift ;;
      --closed) add_json_boolean "isClosed" "true"; shift ;;
      --is-closed) add_json_boolean "isClosed" "$2"; shift 2 ;;
      --category) add_json_param "category" "$2"; shift 2 ;;
      --parent-task) add_json_param "parentTaskId" "$2"; shift 2 ;;
      --sprint) add_json_param "sprintId" "$2"; shift 2 ;;
      --label) add_json_param "label" "$2"; shift 2 ;;
      --contact) add_json_param "contactId" "$2"; shift 2 ;;
      --company) add_json_param "companyId" "$2"; shift 2 ;;
      --deal) add_json_param "dealId" "$2"; shift 2 ;;
      --lead) add_json_param "leadId" "$2"; shift 2 ;;
      --due-before) add_json_param "dueBefore" "$2"; shift 2 ;;
      --due-after) add_json_param "dueAfter" "$2"; shift 2 ;;
      --search) add_json_param "searchTerm" "$2"; shift 2 ;;
      --include-subtasks) add_json_boolean "includeSubtasks" "true"; shift ;;
      --sort-by) add_json_param "sortBy" "$2"; shift 2 ;;
      --sort-order) add_json_param "sortOrder" "$2"; shift 2 ;;
      --limit) add_json_number "limit" "$2"; shift 2 ;;
      --offset) add_json_number "offset" "$2"; shift 2 ;;
      *) shift ;;
    esac
  done
  printf '%s\n' "$json"
}

dedicated_cli_request() {
  local operation="$1" input="$2"
  local env_args=()
  [[ -n "${ENV_ARG:-}" ]] && env_args=(--env "$ENV_ARG")
  _synatra_cli_exec request "${env_args[@]}" --operation "$operation" --input "$input" --json \
    | jq 'if .version == 1 and .command == "request" and has("data") then .data.body else . end'
}

list_tasks() {
  local query
  if [[ "$SYNATRA_USE_DEDICATED_CLI" -eq 1 ]]; then
    dedicated_cli_request "tasks.list" "$(build_task_query_json "$@")"
    return
  fi
  query=$(build_query_string "$@")
  [[ -n "$ENV_PREFIX" ]] && echo "${ENV_PREFIX}Listing tasks from ${BASE_URL}" >&2
  synatra_curl "${CURL_OPTS[@]}" "${BASE_URL}/api/v1/synatra/tasks${query}" | jq .
}

get_task() {
  local task_id="$1"
  if [[ -z "$task_id" ]]; then
    echo "Error: task id or number (e.g. TASK-0345) is required" >&2
    exit 1
  fi
  if [[ "$SYNATRA_USE_DEDICATED_CLI" -eq 1 ]]; then
    dedicated_cli_request "tasks.get" "$(jq -cn --arg taskId "$task_id" '{taskId:$taskId}')"
    return
  fi
  [[ -n "$ENV_PREFIX" ]] && echo "${ENV_PREFIX}Getting task ${task_id} from ${BASE_URL}" >&2
  synatra_curl "${CURL_OPTS[@]}" "${BASE_URL}/api/v1/synatra/tasks/${task_id}" | jq .
}

get_subtasks() {
  local task_id="$1"
  if [[ -z "$task_id" ]]; then
    echo "Error: task id or number (e.g. TASK-0345) is required" >&2
    exit 1
  fi
  if [[ "$SYNATRA_USE_DEDICATED_CLI" -eq 1 ]]; then
    dedicated_cli_request "tasks.subtasks.list" "$(jq -cn --arg taskId "$task_id" '{taskId:$taskId}')"
    return
  fi
  [[ -n "$ENV_PREFIX" ]] && echo "${ENV_PREFIX}Getting subtasks for ${task_id} from ${BASE_URL}" >&2
  synatra_curl "${CURL_OPTS[@]}" "${BASE_URL}/api/v1/synatra/tasks/${task_id}/subtasks" | jq .
}

get_comments() {
  local task_id="$1"
  if [[ -z "$task_id" ]]; then
    echo "Error: task id or number (e.g. TASK-0345) is required" >&2
    exit 1
  fi
  [[ -n "$ENV_PREFIX" ]] && echo "${ENV_PREFIX}Getting comments for ${task_id} from ${BASE_URL}" >&2
  local encoded_task_id
  encoded_task_id=$(printf '%s' "$task_id" | jq -sRr @uri)
  synatra_curl "${CURL_OPTS[@]}" \
    "${BASE_URL}/api/v1/synatra/comments?entityType=task&entityId=${encoded_task_id}" | jq .
}

require_confirm() {
  local confirm="$1"
  local action="$2"
  if [[ "$confirm" != "yes" ]]; then
    echo "Error: '${action}' is a write operation; pass --confirm yes to proceed." >&2
    exit 1
  fi
}

# Parses the standard write flags into globals (TITLE, DESCRIPTION, PROJECT_ID, …).
# Caller resets these to "" beforehand and then drives behaviour from them.
parse_task_fields() {
  TITLE=""; DESCRIPTION=""; PROJECT_ID=""; PRIORITY=""; STAGE_ID=""; PIPELINE_ID=""
  OWNER_ID=""; REPORTER_ID=""; DUE_DATE=""; START_DATE=""; CATEGORY=""
  PARENT_TASK_ID=""; CONTACT_ID=""; COMPANY_ID=""; DEAL_ID=""; LEAD_ID=""
  SPRINT_ID=""; CLEAR_SPRINT="false"; PHASE_ID=""; CLEAR_PHASE="false"; TASK_TYPE=""
  CONFIRM=""

  while [[ $# -gt 0 ]]; do
    case "$1" in
      --title)           TITLE="$2"; shift 2 ;;
      --description)     DESCRIPTION="$2"; shift 2 ;;
      --project)         PROJECT_ID="$2"; shift 2 ;;
      --phase)           PHASE_ID="$2"; shift 2 ;;
      --clear-phase)     CLEAR_PHASE="true"; shift ;;
      --task-type)       TASK_TYPE="$2"; shift 2 ;;
      --priority)        PRIORITY="$2"; shift 2 ;;
      --status)          STAGE_ID="$2"; shift 2 ;;
      --pipeline)        PIPELINE_ID="$2"; shift 2 ;;
      --owner-id)        OWNER_ID="$2"; shift 2 ;;
      --reporter-id)     REPORTER_ID="$2"; shift 2 ;;
      --due-date)        DUE_DATE="$2"; shift 2 ;;
      --start-date)      START_DATE="$2"; shift 2 ;;
      --category)        CATEGORY="$2"; shift 2 ;;
      --parent-task-id)  PARENT_TASK_ID="$2"; shift 2 ;;
      --sprint)          SPRINT_ID="$2"; shift 2 ;;
      --clear-sprint)    CLEAR_SPRINT="true"; shift ;;
      --contact-id)      CONTACT_ID="$2"; shift 2 ;;
      --company-id)      COMPANY_ID="$2"; shift 2 ;;
      --deal-id)         DEAL_ID="$2"; shift 2 ;;
      --lead-id)         LEAD_ID="$2"; shift 2 ;;
      --confirm)         CONFIRM="$2"; shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done
  if [[ -n "$PHASE_ID" && "$CLEAR_PHASE" == "true" ]]; then
    echo "Error: --phase and --clear-phase cannot be used together" >&2
    exit 1
  fi
}

# Builds the JSON request body from the globals set by parse_task_fields.
# Empty strings become null and are filtered out, so an update only sends
# the fields the caller actually provided.
task_json_body() {
  jq -n \
    --arg title         "${TITLE:-}" \
    --arg description   "${DESCRIPTION:-}" \
    --arg projectId     "${PROJECT_ID:-}" \
    --arg phaseId       "${PHASE_ID:-}" \
    --arg clearPhase    "${CLEAR_PHASE:-false}" \
    --arg taskType      "${TASK_TYPE:-}" \
    --arg priority      "${PRIORITY:-}" \
    --arg stageId       "${STAGE_ID:-}" \
    --arg pipelineId    "${PIPELINE_ID:-}" \
    --arg ownerId       "${OWNER_ID:-}" \
    --arg reporterId    "${REPORTER_ID:-}" \
    --arg dueDate       "${DUE_DATE:-}" \
    --arg startDate     "${START_DATE:-}" \
    --arg category      "${CATEGORY:-}" \
    --arg parentTaskId  "${PARENT_TASK_ID:-}" \
    --arg sprintId      "${SPRINT_ID:-}" \
    --arg clearSprint   "${CLEAR_SPRINT:-false}" \
    --arg contactId     "${CONTACT_ID:-}" \
    --arg companyId     "${COMPANY_ID:-}" \
    --arg dealId        "${DEAL_ID:-}" \
    --arg leadId        "${LEAD_ID:-}" \
    '{
      title:               (if $title == "" then null else $title end),
      description:         (if $description == "" then null else $description end),
      projectId:           (if $projectId == "" then null else $projectId end),
      taskType:            (if $taskType == "" then null else $taskType end),
      priority:            (if $priority == "" then null else $priority end),
      lifecycleStageId:    (if $stageId == "" then null else $stageId end),
      lifecyclePipelineId: (if $pipelineId == "" then null else $pipelineId end),
      ownerId:             (if $ownerId == "" then null else $ownerId end),
      reporterId:          (if $reporterId == "" then null else $reporterId end),
      dueDate:             (if $dueDate == "" then null else $dueDate end),
      startDate:           (if $startDate == "" then null else $startDate end),
      category:            (if $category == "" then null else $category end),
      parentTaskId:        (if $parentTaskId == "" then null else $parentTaskId end),
      contactId:           (if $contactId == "" then null else $contactId end),
      companyId:           (if $companyId == "" then null else $companyId end),
      dealId:              (if $dealId == "" then null else $dealId end),
      leadId:              (if $leadId == "" then null else $leadId end)
    }
    | with_entries(select(.value != null))
    | if $clearPhase == "true" then . + {phaseId: null}
      elif $phaseId != "" then . + {phaseId: $phaseId}
      else . end
    | if $clearSprint == "true" then . + {sprintId: null}
      elif $sprintId != "" then . + {sprintId: $sprintId}
      else . end'
}

create_task() {
  parse_task_fields "$@"
  require_confirm "$CONFIRM" "create"
  if [[ -z "$TITLE" ]]; then
    echo "Error: --title is required to create a task" >&2
    exit 1
  fi
  if [[ -z "$PROJECT_ID" ]]; then
    echo "Error: --project is required to create a task" >&2
    exit 1
  fi
  if [[ "$CLEAR_SPRINT" == "true" ]]; then
    echo "Error: --clear-sprint is only valid when updating a task" >&2
    exit 1
  fi
  if [[ "$CLEAR_PHASE" == "true" ]]; then
    echo "Error: --clear-phase is only valid when updating a task" >&2
    exit 1
  fi
  if [[ -n "$TASK_TYPE" && "$TASK_TYPE" != "task" && "$TASK_TYPE" != "milestone" ]]; then
    echo "Error: --task-type must be task or milestone" >&2
    exit 1
  fi
  [[ -n "$ENV_PREFIX" ]] && echo "${ENV_PREFIX}Creating task in ${BASE_URL}" >&2
  task_json_body | synatra_curl "${CURL_OPTS[@]}" -X POST --data @- "${BASE_URL}/api/v1/synatra/tasks" | jq .
}

update_task() {
  local task_id="${1:-}"
  if [[ -z "$task_id" ]]; then
    echo "Error: task UUID is required" >&2
    exit 1
  fi
  shift
  parse_task_fields "$@"
  require_confirm "$CONFIRM" "update"
  if [[ -n "$TASK_TYPE" && "$TASK_TYPE" != "task" && "$TASK_TYPE" != "milestone" ]]; then
    echo "Error: --task-type must be task or milestone" >&2
    exit 1
  fi
  [[ -n "$ENV_PREFIX" ]] && echo "${ENV_PREFIX}Updating task ${task_id} in ${BASE_URL}" >&2
  task_json_body | synatra_curl "${CURL_OPTS[@]}" -X PATCH --data @- "${BASE_URL}/api/v1/synatra/tasks/${task_id}" | jq .
}

complete_task() {
  local task_id="${1:-}"
  if [[ -z "$task_id" ]]; then
    echo "Error: task UUID is required" >&2
    exit 1
  fi
  shift
  local confirm=""
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --confirm) confirm="$2"; shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done
  require_confirm "$confirm" "complete"
  [[ -n "$ENV_PREFIX" ]] && echo "${ENV_PREFIX}Completing task ${task_id} in ${BASE_URL}" >&2
  synatra_curl "${CURL_OPTS[@]}" -X POST --data '{}' "${BASE_URL}/api/v1/synatra/tasks/${task_id}/complete" | jq .
}

delete_task() {
  local task_id="${1:-}"
  if [[ -z "$task_id" ]]; then
    echo "Error: task UUID is required" >&2
    exit 1
  fi
  shift
  local confirm=""
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --confirm) confirm="$2"; shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done
  require_confirm "$confirm" "delete"
  [[ -n "$ENV_PREFIX" ]] && echo "${ENV_PREFIX}Deleting task ${task_id} in ${BASE_URL}" >&2
  synatra_curl "${CURL_OPTS[@]}" -X DELETE "${BASE_URL}/api/v1/synatra/tasks/${task_id}"
}

list_projects() {
  local query=""
  local input='{}'
  local first=1

  add_project_param() {
    local key="$1"
    local value="$2"
    if [[ -n "$value" ]]; then
      input=$(printf '%s' "$input" | jq -c --arg key "$key" --arg value "$value" '. + {($key): $value}')
      if [[ $first -eq 1 ]]; then
        query="?${key}=$(printf '%s' "$value" | jq -sRr @uri)"
        first=0
      else
        query+="&${key}=$(printf '%s' "$value" | jq -sRr @uri)"
      fi
    fi
  }

  add_project_boolean() {
    local key="$1" value="$2"
    [[ "$value" == "true" || "$value" == "false" ]] || { echo "Error: $key must be true or false" >&2; exit 1; }
    input=$(printf '%s' "$input" | jq -c --arg key "$key" --argjson value "$value" '. + {($key): $value}')
    if [[ $first -eq 1 ]]; then query="?${key}=${value}"; first=0; else query+="&${key}=${value}"; fi
  }

  add_project_number() {
    local key="$1" value="$2"
    [[ "$value" =~ ^[0-9]+$ ]] || { echo "Error: $key must be a non-negative integer" >&2; exit 1; }
    if [[ -n "$value" ]]; then
      input=$(printf '%s' "$input" | jq -c --arg key "$key" --argjson value "$value" '. + {($key): $value}')
      if [[ $first -eq 1 ]]; then query="?${key}=${value}"; first=0; else query+="&${key}=${value}"; fi
    fi
  }

  while [[ $# -gt 0 ]]; do
    case "$1" in
      --owner|--owner-id) add_project_param "ownerId" "$2"; shift 2 ;;
      --contact-id) add_project_param "contactId" "$2"; shift 2 ;;
      --contact-empty) add_project_boolean "contactIdIsEmpty" "true"; shift ;;
      --contact-not-empty) add_project_boolean "contactIdIsEmpty" "false"; shift ;;
      --company-id) add_project_param "companyId" "$2"; shift 2 ;;
      --company-empty) add_project_boolean "companyIdIsEmpty" "true"; shift ;;
      --company-not-empty) add_project_boolean "companyIdIsEmpty" "false"; shift ;;
      --deal-id) add_project_param "dealId" "$2"; shift 2 ;;
      --deal-empty) add_project_boolean "dealIdIsEmpty" "true"; shift ;;
      --deal-not-empty) add_project_boolean "dealIdIsEmpty" "false"; shift ;;
      --parent-project-id) add_project_param "parentProjectId" "$2"; shift 2 ;;
      --parent-empty) add_project_boolean "parentProjectIdIsEmpty" "true"; shift ;;
      --parent-not-empty) add_project_boolean "parentProjectIdIsEmpty" "false"; shift ;;
      --pipeline-id) add_project_param "lifecyclePipelineId" "$2"; shift 2 ;;
      --stage-id) add_project_param "lifecycleStageId" "$2"; shift 2 ;;
      --search) add_project_param "search" "$2"; shift 2 ;;
      --sort-by) add_project_param "sortBy" "$2"; shift 2 ;;
      --sort-order) add_project_param "sortOrder" "$2"; shift 2 ;;
      --limit) add_project_number "limit" "$2"; shift 2 ;;
      --offset) add_project_number "offset" "$2"; shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done

  if [[ "$SYNATRA_USE_DEDICATED_CLI" -eq 1 ]]; then
    dedicated_cli_request "projects.list" "$input"
    return
  fi
  [[ -n "$ENV_PREFIX" ]] && echo "${ENV_PREFIX}Listing projects from ${BASE_URL}" >&2
  synatra_curl "${CURL_OPTS[@]}" "${BASE_URL}/api/v1/synatra/projects${query}" | jq .
}

# Main command parser
case "${1:-}" in
  list)
    shift
    list_tasks "$@"
    ;;
  get)
    shift
    get_task "$@"
    ;;
  subtasks)
    shift
    get_subtasks "$@"
    ;;
  comments)
    shift
    get_comments "$@"
    ;;
  projects)
    shift
    list_projects "$@"
    ;;
  create)
    shift
    create_task "$@"
    ;;
  update)
    shift
    update_task "$@"
    ;;
  complete)
    shift
    complete_task "$@"
    ;;
  delete)
    shift
    delete_task "$@"
    ;;
  -h|--help|help)
    usage
    ;;
  "")
    usage
    exit 1
    ;;
  *)
    echo "Error: Unknown command '$1'" >&2
    usage
    exit 1
    ;;
esac
