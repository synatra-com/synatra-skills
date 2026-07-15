#!/bin/bash
#
# Synatra Projects CLI Helper
#
# Supports project list/create/update/archive and schema discovery endpoints
# through the Synatra external REST API. Write calls send X-Run-Id and log
# approval challenges for webhook correlation.
#

set -euo pipefail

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

Examples:
  synatra-projects.sh list --stage-id STAGE-ID --owner-id USER-ID
  synatra-projects.sh types
  synatra-projects.sh custom-fields
  synatra-projects.sh create --name "Content Backlog" --key "content-backlog"
  synatra-projects.sh update PROJECT-ID --status active --description "Current work backlog"
  synatra-projects.sh archive PROJECT-ID --reason "Completed"
USAGE
}

if [[ "${1:-}" == "-h" || "${1:-}" == "--help" || "${1:-}" == "help" || -z "${1:-}" ]]; then
  usage
  exit 0
fi

if [[ -z "${API_KEY:-}" ]]; then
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
  *)
    echo "Error: Unknown command '${1:-}'" >&2
    usage
    exit 1
    ;;
esac
