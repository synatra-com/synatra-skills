#!/bin/bash
#
# Synatra Projects CLI Helper
#
# Supports project and project-phase management plus schema discovery endpoints
# through the Synatra external REST API. Write calls send X-Run-Id and log
# approval challenges for webhook correlation.
#

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
SCRIPT_DIR_PHYSICAL="$(cd "$(dirname "$0")" && pwd -P)"
REPO_ROOT="$(cd "${SCRIPT_DIR_PHYSICAL}/../../.." && pwd -P)"

RESOLVE_ENV_CANDIDATES=(
  "${SCRIPT_DIR_PHYSICAL}/../../shared/resolve-env.sh"
  "${SCRIPT_DIR_PHYSICAL}/../../.shared/resolve-env.sh"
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

# shellcheck disable=SC1091
source "${RESOLVE_ENV_SH}"
# shellcheck disable=SC1091
source "$(dirname "${RESOLVE_ENV_SH}")/synatra-write-helpers.sh"

eval "$(extract_env_flag "$@")"
resolve_synatra_env "$ENV_ARG"

init_write_session
CURL_BASE=(-s -H "Authorization: Bearer $API_KEY" -H "Content-Type: application/json")

usage() {
  cat << 'USAGE'
Synatra Projects CLI

Usage: synatra-projects.sh [--env <workspace>] <command> [options]

Commands:
  list                         List projects
  types                        Get project type definitions
  custom-fields                Get project custom-fields schema
  create                       Create a project
  update <projectId>           Update a project
  archive <projectId>          Archive a project
  phases <projectId>           List a project's phases and closing milestones
  phase-create <projectId>     Create a project phase
  phase-update <phaseId>       Update a project phase
  phase-reorder <projectId>    Reorder project phases
  phase-delete <phaseId>       Delete a project phase

Project templates (using):
  templates [--archived]       List active templates (--archived: archived ones, admins)
  template <templateId>        Read a template's phases and tasks
  create-from-template <templateId> --name <text> --key <text> [create options]
                               [--client-operation-id <uuid>] [--wait]
                               Create a project from a template; --wait polls until done
  instantiation <jobId>        Read the progress of a create-from-template
  instantiation-cancel <jobId> Stop a create-from-template (the partial project is kept)

Project templates (curating; template admins):
  template-create --name <text> [--description <text>]
  template-capture <projectId> --name <text> [--description <text>]
  template-update <templateId> [--name] [--description] [--archive|--restore]
  template-delete <templateId> --confirm yes
  template-phase-create <templateId> --name <text> [--description] [--sort-order]
  template-phase-update <templateId> <phaseId> [--name] [--description] [--sort-order]
                               [--closing-task-id <templateTaskId>; empty clears]
  template-phase-delete <templateId> <phaseId> --confirm yes
  template-task-create <templateId> --title <text> [--description] [--phase-id]
                               [--parent-id] [--category] [--priority]
                               [--estimated-hours] [--sort-order]
  template-task-update <templateId> <taskId> [same fields; empty value clears]
  template-task-delete <templateId> <taskId> --confirm yes

Global Options:
  --env <env>                  Target workspace/credential profile (e.g., spider-production, spider-staging, dev)

list Options:
  --owner-id <userId>
  --contact-id <id>
  --contact-empty | --contact-not-empty
  --company-id <id>
  --company-empty | --company-not-empty
  --deal-id <id>
  --deal-empty | --deal-not-empty
  --parent-project-id <id>
  --parent-empty | --parent-not-empty
  --pipeline-id <id>
  --stage-id <id>
  --search <term>
  --sort-by <field>
  --sort-order <asc|desc>
  --limit <n>
  --offset <n>

create Options:
  --name <text>                Required
  --key <text>                 Required
  --description <text>
  --status <value>
  --start-date <date>
  --target-end-date <date>
  --owner-id <userId>
  --lifecycle-pipeline-id <id>
  --lifecycle-stage-id <id>
  --repository <text>
  --default-branch <text>
  --tag <value>                Repeatable
  --tags <csv>                 Comma-separated alternative to --tag
  --parent-project-id <id>
  --contact-id <id>
  --company-id <id>
  --deal-id <id>

update Options:
  --name <text>
  --description <text>
  --status <value>
  --owner-id <userId>          Pass an empty string to clear
  --start-date <date>
  --target-end-date <date>
  --actual-end-date <date>
  --lifecycle-pipeline-id <id>
  --lifecycle-stage-id <id>
  --repository <text>
  --default-branch <text>
  --tag <value>                Repeatable
  --tags <csv>                 Comma-separated alternative to --tag
  --parent-project-id <id>     Pass an empty string to clear
  --contact-id <id>            Pass an empty string to clear
  --company-id <id>            Pass an empty string to clear
  --deal-id <id>               Pass an empty string to clear

archive Options:
  --reason <text>

phase-create Options:
  --name <text>                Required
  --description <text>
  --exit-criteria <text>
  --sort-order <number>
  --start-date <date>
  --end-date <date>
  --owner-id <userId>
  --team-id <id>
  --color <value>              teal|terracotta|gold|steel|sage|plum|indigo|slate
  --icon <value>               flag|map|compass|hammer|rocket|check-circle|archive|sparkles
  --lifecycle-pipeline-id <id>
  --lifecycle-stage-id <id>
  --without-closing-milestone  Do not create the normal closing milestone
  --closing-milestone-title <text>

phase-update accepts the same descriptive fields. Pass an empty string to clear
description, exit criteria, dates, owner, team, or lifecycle fields.

phase-reorder Options:
  --phase-id <id>              Repeat in the desired leading order

phase-delete Options:
  --confirm yes                Required because deletion also changes the phase's tasks

Examples:
  synatra-projects.sh list --stage-id STAGE-ID --owner-id USER-ID
  synatra-projects.sh types
  synatra-projects.sh custom-fields
  synatra-projects.sh create --name "Content Backlog" --key "content-backlog"
  synatra-projects.sh update PROJECT-ID --status active --description "Current work backlog"
  synatra-projects.sh archive PROJECT-ID --reason "Completed"
  synatra-projects.sh phases PROJECT-ID
  synatra-projects.sh phase-create PROJECT-ID --name "Delivery"
  synatra-projects.sh phase-reorder PROJECT-ID --phase-id PHASE-2 --phase-id PHASE-1
  synatra-projects.sh phase-delete PHASE-ID --confirm yes
USAGE
}

if [[ "${1:-}" == "-h" || "${1:-}" == "--help" || "${1:-}" == "help" || -z "${1:-}" ]]; then
  usage
  exit 0
fi

if [[ "${SYNATRA_USE_DEDICATED_CLI:-0}" -eq 0 && -z "${API_KEY:-}" ]]; then
  echo "Error: No API key found for workspace '${SYNATRA_ENV}'. Check the native OS credential store, assistant workspace config, or run skills/shared/synatra-env-list.sh" >&2
  exit 1
fi

if ! command -v jq >/dev/null 2>&1; then
  echo "Error: jq is required" >&2
  exit 1
fi
if [[ "${SYNATRA_USE_DEDICATED_CLI:-0}" -ne 1 ]] && ! command -v curl >/dev/null 2>&1; then
  echo "Error: synatra_curl is required" >&2
  exit 1
fi

HTTP_CODE=""
BODY=""

split_response() {
  local full_response="$1"
  HTTP_CODE=$(echo "$full_response" | tail -1)
  BODY=$(echo "$full_response" | sed '$d')
}

record_approval() {
  local action="$1"
  local body="$2"
  local challenge_id
  challenge_id=$(echo "$body" | jq -r '.challengeId // .error.details.challengeId // empty' 2>/dev/null || true)
  mkdir -p "$(dirname "$WRITE_RUNS_LOG")"
  printf '{"timestamp":"%s","runId":"%s","challengeId":"%s","action":"%s","environment":"%s","pid":%d,"ppid":%d}\n' \
    "$(date -u +%Y-%m-%dT%H:%M:%SZ)" \
    "$RUN_ID" \
    "${challenge_id:-}" \
    "$action" \
    "$SYNATRA_ENV" \
    "$$" \
    "${PPID:-0}" \
    >> "$WRITE_RUNS_LOG"

  echo "Approval required."
  echo "Run ID: $RUN_ID"
  if [[ -n "${challenge_id:-}" ]]; then
    echo "Challenge ID: $challenge_id"
  fi
  echo ""
  echo "$body" | jq . 2>/dev/null || echo "$body"
}

is_approval_response() {
  local code="$1"
  local body="$2"
  if [[ "$code" == "402" || "$code" == "403" ]]; then
    if echo "$body" | grep -q '"APPROVAL_REQUIRED"' 2>/dev/null; then
      return 0
    fi
  fi
  return 1
}

request_json() {
  local method="$1"
  local url="$2"
  local body="${3:-}"
  local include_run_id="${4:-false}"

  local headers=("${CURL_BASE[@]}")
  if [[ "$include_run_id" == "true" ]]; then
    headers+=(-H "X-Run-Id: $RUN_ID")
  fi

  local response
  if [[ -n "$body" ]]; then
    response=$(synatra_curl "${headers[@]}" -w "\n%{http_code}" -X "$method" -d "$body" "$url")
  else
    response=$(synatra_curl "${headers[@]}" -w "\n%{http_code}" -X "$method" "$url")
  fi

  split_response "$response"
}

print_or_fail() {
  local action="${1:-}"

  if is_approval_response "$HTTP_CODE" "$BODY"; then
    record_approval "$action" "$BODY"
    return 0
  fi

  echo "$BODY" | jq . 2>/dev/null || echo "$BODY"
  if [[ "$HTTP_CODE" -lt 200 || "$HTTP_CODE" -ge 300 ]]; then
    exit 1
  fi
}

uri() {
  printf '%s' "$1" | jq -sRr @uri
}

add_string_field() {
  local json="$1"
  local key="$2"
  local value="$3"
  if [[ -z "$value" ]]; then
    echo "$json"
  else
    echo "$json" | jq --arg k "$key" --arg v "$value" '. + {($k): $v}'
  fi
}

# Adds a clearable string field: only emits a key if `was_set` is "true".
# Empty value with was_set=true is emitted as JSON null (clears the field).
add_clearable_string_field() {
  local json="$1"
  local key="$2"
  local was_set="$3"
  local value="$4"
  if [[ "$was_set" != "true" ]]; then
    echo "$json"
  elif [[ -z "$value" ]]; then
    echo "$json" | jq --arg k "$key" '. + {($k): null}'
  else
    echo "$json" | jq --arg k "$key" --arg v "$value" '. + {($k): $v}'
  fi
}

# Adds a string-array field built from repeated --tag flags and/or a --tags CSV.
# Only emits a key if at least one value was collected.
add_string_array_field() {
  local json="$1"
  local key="$2"
  local csv="$3"
  if [[ -z "$csv" ]]; then
    echo "$json"
  else
    echo "$json" | jq --arg k "$key" --arg v "$csv" '. + {($k): ($v | split(",") | map(select(length > 0)))}'
  fi
}

add_number_field() {
  local json="$1" key="$2" value="$3"
  if [[ -z "$value" ]]; then
    echo "$json"
  elif [[ "$value" =~ ^-?([0-9]+([.][0-9]+)?|[.][0-9]+)$ ]]; then
    echo "$json" | jq --arg k "$key" --argjson v "$value" '. + {($k): $v}'
  else
    echo "Error: --sort-order must be a finite number" >&2
    return 1
  fi
}

build_list_url() {
  local url="${BASE_URL}/api/v1/synatra/projects"
  local first=1

  add_query_param() {
    local key="$1"
    local value="$2"
    if [[ -n "$value" ]]; then
      if [[ $first -eq 1 ]]; then
        url+="?${key}=$(uri "$value")"
        first=0
      else
        url+="&${key}=$(uri "$value")"
      fi
    fi
  }

  while [[ $# -gt 0 ]]; do
    case "$1" in
      --owner-id) add_query_param "ownerId" "$2"; shift 2 ;;
      --contact-id) add_query_param "contactId" "$2"; shift 2 ;;
      --contact-empty) add_query_param "contactIdIsEmpty" "true"; shift ;;
      --contact-not-empty) add_query_param "contactIdIsEmpty" "false"; shift ;;
      --company-id) add_query_param "companyId" "$2"; shift 2 ;;
      --company-empty) add_query_param "companyIdIsEmpty" "true"; shift ;;
      --company-not-empty) add_query_param "companyIdIsEmpty" "false"; shift ;;
      --deal-id) add_query_param "dealId" "$2"; shift 2 ;;
      --deal-empty) add_query_param "dealIdIsEmpty" "true"; shift ;;
      --deal-not-empty) add_query_param "dealIdIsEmpty" "false"; shift ;;
      --parent-project-id) add_query_param "parentProjectId" "$2"; shift 2 ;;
      --parent-empty) add_query_param "parentProjectIdIsEmpty" "true"; shift ;;
      --parent-not-empty) add_query_param "parentProjectIdIsEmpty" "false"; shift ;;
      --pipeline-id) add_query_param "lifecyclePipelineId" "$2"; shift 2 ;;
      --stage-id) add_query_param "lifecycleStageId" "$2"; shift 2 ;;
      --search) add_query_param "search" "$2"; shift 2 ;;
      --sort-by) add_query_param "sortBy" "$2"; shift 2 ;;
      --sort-order) add_query_param "sortOrder" "$2"; shift 2 ;;
      --limit) add_query_param "limit" "$2"; shift 2 ;;
      --offset) add_query_param "offset" "$2"; shift 2 ;;
      --cursor) add_query_param "cursor" "$2"; shift 2 ;;
      # Repeatable: one JSON condition per flag, e.g. '{"fieldKey":"approver","operator":"equals","value":"USER-ID"}'.
      --custom-filter) add_query_param "customFieldFilters" "$2"; shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done

  echo "$url"
}

command_list() {
  local url
  url=$(build_list_url "$@")
  request_json "GET" "$url"
  print_or_fail "list"
}

command_types() {
  request_json "GET" "${BASE_URL}/api/v1/synatra/projects/types"
  print_or_fail "types"
}

command_custom_fields() {
  request_json "GET" "${BASE_URL}/api/v1/synatra/projects/custom-fields/schema"
  print_or_fail "custom-fields"
}

command_create() {
  local name=""
  local key=""
  local description=""
  local status=""
  local start_date=""
  local target_end_date=""
  local owner_id=""
  local lifecycle_pipeline_id=""
  local lifecycle_stage_id=""
  local repository=""
  local default_branch=""
  local tags_csv=""
  local parent_project_id=""
  local parent_project_id_set="false"
  local contact_id=""
  local company_id=""
  local deal_id=""
  local payload='{}'

  while [[ $# -gt 0 ]]; do
    case "$1" in
      --name) name="$2"; shift 2 ;;
      --key) key="$2"; shift 2 ;;
      --description) description="$2"; shift 2 ;;
      --status) status="$2"; shift 2 ;;
      --start-date) start_date="$2"; shift 2 ;;
      --target-end-date) target_end_date="$2"; shift 2 ;;
      --owner-id) owner_id="$2"; shift 2 ;;
      --lifecycle-pipeline-id) lifecycle_pipeline_id="$2"; shift 2 ;;
      --lifecycle-stage-id) lifecycle_stage_id="$2"; shift 2 ;;
      --repository) repository="$2"; shift 2 ;;
      --default-branch) default_branch="$2"; shift 2 ;;
      --tag) tags_csv="${tags_csv:+$tags_csv,}$2"; shift 2 ;;
      --tags) tags_csv="${tags_csv:+$tags_csv,}$2"; shift 2 ;;
      --parent-project-id) parent_project_id="$2"; parent_project_id_set="true"; shift 2 ;;
      --contact-id) contact_id="$2"; shift 2 ;;
      --company-id) company_id="$2"; shift 2 ;;
      --deal-id) deal_id="$2"; shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done

  if [[ -z "$name" || -z "$key" ]]; then
    echo "Error: --name and --key are required" >&2
    exit 1
  fi

  payload=$(add_string_field "$payload" "name" "$name")
  payload=$(add_string_field "$payload" "key" "$key")
  payload=$(add_string_field "$payload" "description" "$description")
  payload=$(add_string_field "$payload" "status" "$status")
  payload=$(add_string_field "$payload" "startDate" "$start_date")
  payload=$(add_string_field "$payload" "targetEndDate" "$target_end_date")
  payload=$(add_string_field "$payload" "ownerId" "$owner_id")
  payload=$(add_string_field "$payload" "lifecyclePipelineId" "$lifecycle_pipeline_id")
  payload=$(add_string_field "$payload" "lifecycleStageId" "$lifecycle_stage_id")
  payload=$(add_string_field "$payload" "repository" "$repository")
  payload=$(add_string_field "$payload" "defaultBranch" "$default_branch")
  payload=$(add_string_array_field "$payload" "tags" "$tags_csv")
  payload=$(add_clearable_string_field "$payload" "parentProjectId" "$parent_project_id_set" "$parent_project_id")
  payload=$(add_string_field "$payload" "contactId" "$contact_id")
  payload=$(add_string_field "$payload" "companyId" "$company_id")
  payload=$(add_string_field "$payload" "dealId" "$deal_id")

  request_json "POST" "${BASE_URL}/api/v1/synatra/projects" "$payload" "true"
  print_or_fail "create"
}

command_update() {
  local project_id="${1:-}"
  shift || true
  if [[ -z "$project_id" ]]; then
    echo "Error: projectId is required" >&2
    exit 1
  fi

  local name=""
  local description=""
  local status=""
  local owner_id=""
  local owner_id_set="false"
  local start_date=""
  local target_end_date=""
  local actual_end_date=""
  local lifecycle_pipeline_id=""
  local lifecycle_stage_id=""
  local repository=""
  local default_branch=""
  local tags_csv=""
  local parent_project_id=""
  local parent_project_id_set="false"
  local contact_id=""
  local contact_id_set="false"
  local company_id=""
  local company_id_set="false"
  local deal_id=""
  local deal_id_set="false"
  local payload='{}'

  while [[ $# -gt 0 ]]; do
    case "$1" in
      --name) name="$2"; shift 2 ;;
      --description) description="$2"; shift 2 ;;
      --status) status="$2"; shift 2 ;;
      --owner-id) owner_id="$2"; owner_id_set="true"; shift 2 ;;
      --start-date) start_date="$2"; shift 2 ;;
      --target-end-date) target_end_date="$2"; shift 2 ;;
      --actual-end-date) actual_end_date="$2"; shift 2 ;;
      --lifecycle-pipeline-id) lifecycle_pipeline_id="$2"; shift 2 ;;
      --lifecycle-stage-id) lifecycle_stage_id="$2"; shift 2 ;;
      --repository) repository="$2"; shift 2 ;;
      --default-branch) default_branch="$2"; shift 2 ;;
      --tag) tags_csv="${tags_csv:+$tags_csv,}$2"; shift 2 ;;
      --tags) tags_csv="${tags_csv:+$tags_csv,}$2"; shift 2 ;;
      --parent-project-id) parent_project_id="$2"; parent_project_id_set="true"; shift 2 ;;
      --contact-id) contact_id="$2"; contact_id_set="true"; shift 2 ;;
      --company-id) company_id="$2"; company_id_set="true"; shift 2 ;;
      --deal-id) deal_id="$2"; deal_id_set="true"; shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done

  payload=$(add_string_field "$payload" "name" "$name")
  payload=$(add_string_field "$payload" "description" "$description")
  payload=$(add_string_field "$payload" "status" "$status")
  payload=$(add_clearable_string_field "$payload" "ownerId" "$owner_id_set" "$owner_id")
  payload=$(add_string_field "$payload" "startDate" "$start_date")
  payload=$(add_string_field "$payload" "targetEndDate" "$target_end_date")
  payload=$(add_string_field "$payload" "actualEndDate" "$actual_end_date")
  payload=$(add_string_field "$payload" "lifecyclePipelineId" "$lifecycle_pipeline_id")
  payload=$(add_string_field "$payload" "lifecycleStageId" "$lifecycle_stage_id")
  payload=$(add_string_field "$payload" "repository" "$repository")
  payload=$(add_string_field "$payload" "defaultBranch" "$default_branch")
  payload=$(add_string_array_field "$payload" "tags" "$tags_csv")
  payload=$(add_clearable_string_field "$payload" "parentProjectId" "$parent_project_id_set" "$parent_project_id")
  payload=$(add_clearable_string_field "$payload" "contactId" "$contact_id_set" "$contact_id")
  payload=$(add_clearable_string_field "$payload" "companyId" "$company_id_set" "$company_id")
  payload=$(add_clearable_string_field "$payload" "dealId" "$deal_id_set" "$deal_id")

  if [[ "$payload" == "{}" ]]; then
    echo "Error: no update fields provided" >&2
    exit 1
  fi

  request_json "PATCH" "${BASE_URL}/api/v1/synatra/projects/${project_id}" "$payload" "true"
  print_or_fail "update"
}

command_archive() {
  local project_id="${1:-}"
  shift || true
  if [[ -z "$project_id" ]]; then
    echo "Error: projectId is required" >&2
    exit 1
  fi

  local reason=""
  local payload='{}'

  while [[ $# -gt 0 ]]; do
    case "$1" in
      --reason) reason="$2"; shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done

  payload=$(add_string_field "$payload" "reason" "$reason")
  request_json "POST" "${BASE_URL}/api/v1/synatra/projects/${project_id}/archive" "$payload" "true"
  print_or_fail "archive"
}

command_phases() {
  local project_id="${1:-}"
  shift || true
  if [[ -z "$project_id" ]]; then
    echo "Error: projectId is required" >&2
    exit 1
  fi
  local url="${BASE_URL}/api/v1/synatra/project-phases?projectId=$(uri "$project_id")"
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --include-deleted) url+="&includeDeleted=true"; shift ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done
  request_json "GET" "$url"
  print_or_fail "phases"
}

command_phase_mutation() {
  local mode="$1" entity_id="$2"
  shift 2
  if [[ -z "$entity_id" ]]; then
    echo "Error: ${mode} identifier is required" >&2
    exit 1
  fi

  local name="" name_set="false" description="" description_set="false"
  local exit_criteria="" exit_criteria_set="false" sort_order=""
  local start_date="" start_date_set="false" end_date="" end_date_set="false"
  local owner_id="" owner_id_set="false" team_id="" team_id_set="false"
  local color="" icon="" pipeline_id="" pipeline_id_set="false"
  local stage_id="" stage_id_set="false" without_milestone="false"
  local closing_milestone_title="" payload='{}'

  while [[ $# -gt 0 ]]; do
    case "$1" in
      --name) name="$2"; name_set="true"; shift 2 ;;
      --description) description="$2"; description_set="true"; shift 2 ;;
      --exit-criteria) exit_criteria="$2"; exit_criteria_set="true"; shift 2 ;;
      --sort-order) sort_order="$2"; shift 2 ;;
      --start-date) start_date="$2"; start_date_set="true"; shift 2 ;;
      --end-date) end_date="$2"; end_date_set="true"; shift 2 ;;
      --owner-id) owner_id="$2"; owner_id_set="true"; shift 2 ;;
      --team-id) team_id="$2"; team_id_set="true"; shift 2 ;;
      --color) color="$2"; shift 2 ;;
      --icon) icon="$2"; shift 2 ;;
      --lifecycle-pipeline-id) pipeline_id="$2"; pipeline_id_set="true"; shift 2 ;;
      --lifecycle-stage-id) stage_id="$2"; stage_id_set="true"; shift 2 ;;
      --without-closing-milestone) without_milestone="true"; shift ;;
      --closing-milestone-title) closing_milestone_title="$2"; shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done

  if [[ "$name_set" == "true" && -z "$name" ]]; then
    echo "Error: --name cannot be empty" >&2
    exit 1
  fi
  if [[ "$pipeline_id_set" == "true" && -n "$pipeline_id" && ( "$stage_id_set" != "true" || -z "$stage_id" ) ]]; then
    echo "Error: --lifecycle-pipeline-id requires a non-empty --lifecycle-stage-id" >&2
    exit 1
  fi
  if [[ "$mode" == "update" && ( ( "$pipeline_id_set" == "true" && -z "$pipeline_id" ) || ( "$stage_id_set" == "true" && -z "$stage_id" ) ) ]]; then
    if [[ "$pipeline_id_set" != "true" || -n "$pipeline_id" || "$stage_id_set" != "true" || -n "$stage_id" ]]; then
      echo "Error: clearing lifecycle requires empty values for both lifecycle IDs" >&2
      exit 1
    fi
  fi

  if [[ "$mode" == "create" ]]; then
    if [[ "$name_set" != "true" || -z "$name" ]]; then
      echo "Error: --name is required" >&2
      exit 1
    fi
    payload=$(add_string_field "$payload" "projectId" "$entity_id")
    payload=$(add_string_field "$payload" "name" "$name")
    payload=$(add_string_field "$payload" "description" "$description")
    payload=$(add_string_field "$payload" "exitCriteria" "$exit_criteria")
    payload=$(add_string_field "$payload" "startDate" "$start_date")
    payload=$(add_string_field "$payload" "endDate" "$end_date")
    payload=$(add_string_field "$payload" "ownerId" "$owner_id")
    payload=$(add_string_field "$payload" "teamId" "$team_id")
    payload=$(add_string_field "$payload" "lifecyclePipelineId" "$pipeline_id")
    payload=$(add_string_field "$payload" "lifecycleStageId" "$stage_id")
  else
    if [[ "$name_set" == "true" ]]; then
      payload=$(add_string_field "$payload" "name" "$name")
    fi
    payload=$(add_clearable_string_field "$payload" "description" "$description_set" "$description")
    payload=$(add_clearable_string_field "$payload" "exitCriteria" "$exit_criteria_set" "$exit_criteria")
    payload=$(add_clearable_string_field "$payload" "startDate" "$start_date_set" "$start_date")
    payload=$(add_clearable_string_field "$payload" "endDate" "$end_date_set" "$end_date")
    payload=$(add_clearable_string_field "$payload" "ownerId" "$owner_id_set" "$owner_id")
    payload=$(add_clearable_string_field "$payload" "teamId" "$team_id_set" "$team_id")
    payload=$(add_clearable_string_field "$payload" "lifecyclePipelineId" "$pipeline_id_set" "$pipeline_id")
    payload=$(add_clearable_string_field "$payload" "lifecycleStageId" "$stage_id_set" "$stage_id")
  fi
  payload=$(add_number_field "$payload" "sortOrder" "$sort_order")
  payload=$(add_string_field "$payload" "color" "$color")
  payload=$(add_string_field "$payload" "icon" "$icon")

  if [[ "$mode" == "create" ]]; then
    payload=$(add_string_field "$payload" "closingMilestoneTitle" "$closing_milestone_title")
    if [[ "$without_milestone" == "true" ]]; then
      payload=$(echo "$payload" | jq '. + {createClosingMilestone: false}')
    fi
    request_json "POST" "${BASE_URL}/api/v1/synatra/project-phases" "$payload" "true"
    print_or_fail "phase-create"
  else
    if [[ "$without_milestone" == "true" || -n "$closing_milestone_title" ]]; then
      echo "Error: closing milestone options are only valid when creating a phase" >&2
      exit 1
    fi
    if [[ "$payload" == "{}" ]]; then
      echo "Error: no phase update fields provided" >&2
      exit 1
    fi
    request_json "PATCH" "${BASE_URL}/api/v1/synatra/project-phases/${entity_id}" "$payload" "true"
    print_or_fail "phase-update"
  fi
}

command_phase_reorder() {
  local project_id="${1:-}"
  shift || true
  if [[ -z "$project_id" ]]; then
    echo "Error: projectId is required" >&2
    exit 1
  fi
  local phase_ids='[]'
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --phase-id) phase_ids=$(echo "$phase_ids" | jq --arg id "$2" '. + [$id]'); shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done
  if [[ "$(echo "$phase_ids" | jq 'length')" -eq 0 ]]; then
    echo "Error: pass at least one --phase-id" >&2
    exit 1
  fi
  if [[ "$(echo "$phase_ids" | jq 'length')" -gt 500 ]]; then
    echo "Error: pass at most 500 --phase-id values" >&2
    exit 1
  fi
  if [[ "$(echo "$phase_ids" | jq 'unique | length')" -ne "$(echo "$phase_ids" | jq 'length')" ]]; then
    echo "Error: --phase-id values must be unique" >&2
    exit 1
  fi
  local payload
  payload=$(jq -n --arg projectId "$project_id" --argjson orderedPhaseIds "$phase_ids" '{projectId:$projectId, orderedPhaseIds:$orderedPhaseIds}')
  request_json "POST" "${BASE_URL}/api/v1/synatra/project-phases/reorder" "$payload" "true"
  print_or_fail "phase-reorder"
}

command_phase_delete() {
  local phase_id="${1:-}"
  shift || true
  if [[ -z "$phase_id" ]]; then
    echo "Error: phaseId is required" >&2
    exit 1
  fi
  local confirm=""
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --confirm) confirm="$2"; shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done
if [[ "$confirm" != "yes" && "${SYNATRA_CLI_WRITE_CONFIRMED:-0}" != "1" ]]; then
    echo "Error: phase-delete is destructive; pass --confirm yes to proceed." >&2
    exit 1
  fi
  export SYNATRA_CLI_WRITE_CONFIRMED=1
  request_json "DELETE" "${BASE_URL}/api/v1/synatra/project-phases/$(uri "$phase_id")" "" "true"
  print_or_fail "phase-delete"
}

# ---------------------------------------------------------------------------
# Project templates
# ---------------------------------------------------------------------------

TEMPLATES_URL="${BASE_URL}/api/v1/synatra/project-templates"
INSTANTIATIONS_URL="${BASE_URL}/api/v1/synatra/project-template-instantiations"

new_client_operation_id() {
  if command -v uuidgen >/dev/null 2>&1; then
    uuidgen | tr '[:upper:]' '[:lower:]'
  elif [[ -r /proc/sys/kernel/random/uuid ]]; then
    # A minimal Linux image, such as the CI image, has no uuidgen and no python3.
    cat /proc/sys/kernel/random/uuid
  else
    python3 -c 'import uuid; print(uuid.uuid4())'
  fi
}

require_arg() {
  local value="$1" label="$2"
  if [[ -z "$value" ]]; then
    echo "Error: ${label} is required" >&2
    exit 1
  fi
}

require_confirm() {
  local confirm="$1" command="$2"
  if [[ "$confirm" != "yes" && "${SYNATRA_CLI_WRITE_CONFIRMED:-0}" != "1" ]]; then
    echo "Error: ${command} is destructive; pass --confirm yes to proceed." >&2
    exit 1
  fi
  export SYNATRA_CLI_WRITE_CONFIRMED=1
}

command_templates() {
  local url="$TEMPLATES_URL" separator="?"
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --archived) url="${TEMPLATES_URL}/archived"; shift ;;
      --limit) url+="${separator}limit=$(uri "$2")"; separator="&"; shift 2 ;;
      --cursor) url+="${separator}cursor=$(uri "$2")"; separator="&"; shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done
  request_json "GET" "$url"
  print_or_fail "templates"
}

command_template() {
  local template_id="${1:-}"
  require_arg "$template_id" "templateId"
  request_json "GET" "${TEMPLATES_URL}/$(uri "$template_id")"
  print_or_fail "template"
}

command_instantiation() {
  local job_id="${1:-}"
  require_arg "$job_id" "jobId"
  request_json "GET" "${INSTANTIATIONS_URL}/$(uri "$job_id")"
  print_or_fail "instantiation"
}

# Polls until the instantiation reaches a state that will not change by itself.
wait_for_instantiation() {
  local job_id="$1" delay=1 waited=0 status=""
  while (( waited < 300 )); do
    request_json "GET" "${INSTANTIATIONS_URL}/$(uri "$job_id")"
    status=$(echo "$BODY" | jq -r '.data.status // .status // empty' 2>/dev/null || true)
    case "$status" in
      completed|failed|cancelled|paused) break ;;
    esac
    sleep "$delay"; waited=$((waited + delay))
    delay=$(( delay < 8 ? delay * 2 : 10 ))
  done
  print_or_fail "instantiation"
}

command_create_from_template() {
  local template_id="${1:-}"
  shift || true
  require_arg "$template_id" "templateId"
  local name="" key="" description="" start_date="" target_end_date="" owner_id=""
  local lifecycle_pipeline_id="" lifecycle_stage_id="" repository="" default_branch=""
  local tags_csv="" parent_project_id="" contact_id="" company_id="" deal_id=""
  local client_operation_id="" wait="false"
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --name) name="$2"; shift 2 ;;
      --key) key="$2"; shift 2 ;;
      --description) description="$2"; shift 2 ;;
      --start-date) start_date="$2"; shift 2 ;;
      --target-end-date) target_end_date="$2"; shift 2 ;;
      --owner-id) owner_id="$2"; shift 2 ;;
      --lifecycle-pipeline-id) lifecycle_pipeline_id="$2"; shift 2 ;;
      --lifecycle-stage-id) lifecycle_stage_id="$2"; shift 2 ;;
      --repository) repository="$2"; shift 2 ;;
      --default-branch) default_branch="$2"; shift 2 ;;
      --tag|--tags) tags_csv="${tags_csv:+$tags_csv,}$2"; shift 2 ;;
      --parent-project-id) parent_project_id="$2"; shift 2 ;;
      --contact-id) contact_id="$2"; shift 2 ;;
      --company-id) company_id="$2"; shift 2 ;;
      --deal-id) deal_id="$2"; shift 2 ;;
      --client-operation-id) client_operation_id="$2"; shift 2 ;;
      --wait) wait="true"; shift ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done
  if [[ -z "$name" || -z "$key" ]]; then
    echo "Error: --name and --key are required" >&2
    exit 1
  fi
  client_operation_id="${client_operation_id:-$(new_client_operation_id)}"
  local payload='{}'
  payload=$(add_string_field "$payload" "templateId" "$template_id")
  payload=$(add_string_field "$payload" "name" "$name")
  payload=$(add_string_field "$payload" "key" "$key")
  payload=$(add_string_field "$payload" "description" "$description")
  payload=$(add_string_field "$payload" "startDate" "$start_date")
  payload=$(add_string_field "$payload" "targetEndDate" "$target_end_date")
  payload=$(add_string_field "$payload" "ownerId" "$owner_id")
  payload=$(add_string_field "$payload" "lifecyclePipelineId" "$lifecycle_pipeline_id")
  payload=$(add_string_field "$payload" "lifecycleStageId" "$lifecycle_stage_id")
  payload=$(add_string_field "$payload" "repository" "$repository")
  payload=$(add_string_field "$payload" "defaultBranch" "$default_branch")
  payload=$(add_string_array_field "$payload" "tags" "$tags_csv")
  payload=$(add_string_field "$payload" "parentProjectId" "$parent_project_id")
  payload=$(add_string_field "$payload" "contactId" "$contact_id")
  payload=$(add_string_field "$payload" "companyId" "$company_id")
  payload=$(add_string_field "$payload" "dealId" "$deal_id")
  payload=$(add_string_field "$payload" "clientOperationId" "$client_operation_id")
  # Shown so a transport failure can be retried with the SAME id.
  echo "clientOperationId: ${client_operation_id}" >&2
  request_json "POST" "$INSTANTIATIONS_URL" "$payload" "true"
  if [[ "$wait" == "true" && "$HTTP_CODE" -ge 200 && "$HTTP_CODE" -lt 300 ]]; then
    local job_id
    job_id=$(echo "$BODY" | jq -r '.data.jobId // .jobId // empty')
    echo "$BODY" | jq . >&2
    wait_for_instantiation "$job_id"
    return
  fi
  print_or_fail "create-from-template"
}

command_instantiation_cancel() {
  local job_id="${1:-}"
  shift || true
  require_arg "$job_id" "jobId"
  [[ $# -eq 0 ]] || { echo "Unknown option: $1" >&2; exit 1; }
  request_json "POST" "${INSTANTIATIONS_URL}/$(uri "$job_id")/cancel" "" "true"
  print_or_fail "instantiation-cancel"
}

command_template_create() {
  local name="" description="" client_operation_id=""
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --name) name="$2"; shift 2 ;;
      --description) description="$2"; shift 2 ;;
      --client-operation-id) client_operation_id="$2"; shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done
  require_arg "$name" "--name"
  local payload='{}'
  payload=$(add_string_field "$payload" "name" "$name")
  payload=$(add_string_field "$payload" "description" "$description")
  payload=$(add_string_field "$payload" "clientOperationId" "${client_operation_id:-$(new_client_operation_id)}")
  request_json "POST" "$TEMPLATES_URL" "$payload" "true"
  print_or_fail "template-create"
}

command_template_capture() {
  local project_id="${1:-}"
  shift || true
  require_arg "$project_id" "projectId"
  local name="" description="" client_operation_id=""
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --name) name="$2"; shift 2 ;;
      --description) description="$2"; shift 2 ;;
      --client-operation-id) client_operation_id="$2"; shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done
  require_arg "$name" "--name"
  local payload='{}'
  payload=$(add_string_field "$payload" "projectId" "$project_id")
  payload=$(add_string_field "$payload" "name" "$name")
  payload=$(add_string_field "$payload" "description" "$description")
  payload=$(add_string_field "$payload" "clientOperationId" "${client_operation_id:-$(new_client_operation_id)}")
  request_json "POST" "${TEMPLATES_URL}/capture" "$payload" "true"
  print_or_fail "template-capture"
}

command_template_update() {
  local template_id="${1:-}"
  shift || true
  require_arg "$template_id" "templateId"
  local payload='{}' name="" description="" description_set="false"
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --name) name="$2"; shift 2 ;;
      --description) description="$2"; description_set="true"; shift 2 ;;
      --archive) payload=$(echo "$payload" | jq '. + {archived: true}'); shift ;;
      --restore) payload=$(echo "$payload" | jq '. + {archived: false}'); shift ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done
  payload=$(add_string_field "$payload" "name" "$name")
  payload=$(add_clearable_string_field "$payload" "description" "$description_set" "$description")
  request_json "PATCH" "${TEMPLATES_URL}/$(uri "$template_id")" "$payload" "true"
  print_or_fail "template-update"
}

command_template_delete() {
  local template_id="${1:-}"
  shift || true
  require_arg "$template_id" "templateId"
  local confirm=""
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --confirm) confirm="$2"; shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done
  require_confirm "$confirm" "template-delete"
  request_json "DELETE" "${TEMPLATES_URL}/$(uri "$template_id")" "" "true"
  print_or_fail "template-delete"
}

# create: <templateId>; update/delete: <templateId> <phaseId>
command_template_phase() {
  local mode="$1" template_id="${2:-}"
  shift 2 || true
  require_arg "$template_id" "templateId"
  local phase_id=""
  if [[ "$mode" != "create" ]]; then
    phase_id="${1:-}"; shift || true
    require_arg "$phase_id" "phaseId"
  fi
  local payload='{}' name="" description="" description_set="false" sort_order="" confirm=""
  local closing_task_id="" closing_task_set="false"
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --name) name="$2"; shift 2 ;;
      --description) description="$2"; description_set="true"; shift 2 ;;
      --sort-order) sort_order="$2"; shift 2 ;;
      --closing-task-id) closing_task_id="$2"; closing_task_set="true"; shift 2 ;;
      --confirm) confirm="$2"; shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done
  local base="${TEMPLATES_URL}/$(uri "$template_id")/phases"
  case "$mode" in
    create)
      require_arg "$name" "--name"
      payload=$(add_string_field "$payload" "name" "$name")
      payload=$(add_string_field "$payload" "description" "$description")
      payload=$(add_number_field "$payload" "sortOrder" "$sort_order")
      request_json "POST" "$base" "$payload" "true"
      ;;
    update)
      payload=$(add_string_field "$payload" "name" "$name")
      payload=$(add_clearable_string_field "$payload" "description" "$description_set" "$description")
      payload=$(add_number_field "$payload" "sortOrder" "$sort_order")
      payload=$(add_clearable_string_field "$payload" "closingTaskId" "$closing_task_set" "$closing_task_id")
      request_json "PATCH" "${base}/$(uri "$phase_id")" "$payload" "true"
      ;;
    delete)
      require_confirm "$confirm" "template-phase-delete"
      request_json "DELETE" "${base}/$(uri "$phase_id")" "" "true"
      ;;
  esac
  print_or_fail "template-phase-${mode}"
}

# create: <templateId>; update/delete: <templateId> <taskId>
command_template_task() {
  local mode="$1" template_id="${2:-}"
  shift 2 || true
  require_arg "$template_id" "templateId"
  local task_id=""
  if [[ "$mode" != "create" ]]; then
    task_id="${1:-}"; shift || true
    require_arg "$task_id" "taskId"
  fi
  local payload='{}' title="" sort_order="" hours="" confirm="" client_operation_id=""
  local description="" description_set="false" phase_id="" phase_set="false" parent_id="" parent_set="false"
  local category="" category_set="false" priority="" priority_set="false"
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --title) title="$2"; shift 2 ;;
      --description) description="$2"; description_set="true"; shift 2 ;;
      --phase-id) phase_id="$2"; phase_set="true"; shift 2 ;;
      --parent-id) parent_id="$2"; parent_set="true"; shift 2 ;;
      --category) category="$2"; category_set="true"; shift 2 ;;
      --priority) priority="$2"; priority_set="true"; shift 2 ;;
      --estimated-hours) hours="$2"; shift 2 ;;
      --sort-order) sort_order="$2"; shift 2 ;;
      --client-operation-id) client_operation_id="$2"; shift 2 ;;
      --confirm) confirm="$2"; shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done
  local base="${TEMPLATES_URL}/$(uri "$template_id")/tasks"
  case "$mode" in
    create)
      require_arg "$title" "--title"
      payload=$(add_string_field "$payload" "title" "$title")
      payload=$(add_string_field "$payload" "description" "$description")
      payload=$(add_string_field "$payload" "templatePhaseId" "$phase_id")
      payload=$(add_string_field "$payload" "parentTemplateTaskId" "$parent_id")
      payload=$(add_string_field "$payload" "category" "$category")
      payload=$(add_string_field "$payload" "priority" "$priority")
      payload=$(add_number_field "$payload" "estimatedHours" "$hours")
      payload=$(add_number_field "$payload" "sortOrder" "$sort_order")
      payload=$(add_string_field "$payload" "clientOperationId" "${client_operation_id:-$(new_client_operation_id)}")
      request_json "POST" "$base" "$payload" "true"
      ;;
    update)
      # An empty value clears a field (sent as JSON null).
      payload=$(add_string_field "$payload" "title" "$title")
      payload=$(add_clearable_string_field "$payload" "description" "$description_set" "$description")
      payload=$(add_clearable_string_field "$payload" "templatePhaseId" "$phase_set" "$phase_id")
      payload=$(add_clearable_string_field "$payload" "parentTemplateTaskId" "$parent_set" "$parent_id")
      payload=$(add_clearable_string_field "$payload" "category" "$category_set" "$category")
      payload=$(add_clearable_string_field "$payload" "priority" "$priority_set" "$priority")
      payload=$(add_number_field "$payload" "estimatedHours" "$hours")
      payload=$(add_number_field "$payload" "sortOrder" "$sort_order")
      request_json "PATCH" "${base}/$(uri "$task_id")" "$payload" "true"
      ;;
    delete)
      require_confirm "$confirm" "template-task-delete"
      request_json "DELETE" "${base}/$(uri "$task_id")" "" "true"
      ;;
  esac
  print_or_fail "template-task-${mode}"
}

case "${1:-}" in
  list)
    shift
    command_list "$@"
    ;;
  types)
    shift
    command_types "$@"
    ;;
  custom-fields)
    shift
    command_custom_fields "$@"
    ;;
  create)
    shift
    command_create "$@"
    ;;
  update)
    shift
    command_update "$@"
    ;;
  archive)
    shift
    command_archive "$@"
    ;;
  phases)
    shift
    command_phases "$@"
    ;;
  phase-create)
    shift
    command_phase_mutation "create" "${1:-}" "${@:2}"
    ;;
  phase-update)
    shift
    command_phase_mutation "update" "${1:-}" "${@:2}"
    ;;
  phase-reorder)
    shift
    command_phase_reorder "$@"
    ;;
  phase-delete)
    shift
    command_phase_delete "$@"
    ;;
  templates) shift; command_templates "$@" ;;
  template) shift; command_template "$@" ;;
  create-from-template) shift; command_create_from_template "$@" ;;
  instantiation) shift; command_instantiation "$@" ;;
  instantiation-cancel) shift; command_instantiation_cancel "$@" ;;
  template-create) shift; command_template_create "$@" ;;
  template-capture) shift; command_template_capture "$@" ;;
  template-update) shift; command_template_update "$@" ;;
  template-delete) shift; command_template_delete "$@" ;;
  template-phase-create) shift; command_template_phase "create" "$@" ;;
  template-phase-update) shift; command_template_phase "update" "$@" ;;
  template-phase-delete) shift; command_template_phase "delete" "$@" ;;
  template-task-create) shift; command_template_task "create" "$@" ;;
  template-task-update) shift; command_template_task "update" "$@" ;;
  template-task-delete) shift; command_template_task "delete" "$@" ;;
  *)
    echo "Error: Unknown command '${1:-}'" >&2
    usage
    exit 1
    ;;
esac
