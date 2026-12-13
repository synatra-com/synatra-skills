#!/bin/bash
#
# Synatra Notebook CLI Helper
#
# Supports notebook item list/get/create/update, hierarchy operations,
# markdown body access, and CRM entity linking through the Synatra external REST API.
# Write calls send X-Run-Id and log approval challenges for webhook correlation.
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
ENV_PREFIX=$(print_env_prefix)

usage() {
  cat << 'USAGE'
Synatra Notebook CLI

Usage: synatra-notebook.sh [--env <workspace>] <command> [options]

Commands:
  list                            List notebook items
  get <notebookId>                Get one notebook item
  markdown <notebookId>           Read markdown for a notebook item
  create                          Create a notebook item
  update <notebookId>             Update notebook item metadata
  move <notebookId>               Move an item under a parent or back to the root
  create-children <parentId>      Create resumable nested child pages from JSON
  set-markdown <notebookId>       Replace markdown for a document-backed notebook item
  link-entity <notebookId>        Link a notebook item to a CRM entity

Global Options:
  --env <env>                     Target workspace/credential profile (e.g., spider-production, spider-staging, dev)

list Options:
  --type <contentType>
  --status <status>
  --owner-id <userId>
  --stage-id <stageId>
  --search <term>
  --page <n>
  --page-size <n>
  --sort-by <field>
  --sort-order <asc|desc>

create Options:
  --title <text>                  Title (required)
  --description <text>
  --content-type <type>
  --owner-user-id <userId>
  --status <status>
  --tag <value>                   Repeatable
  --tags <csv>                    Comma-separated alternative to --tag
  --markdown <text>
  --markdown-file <path>
  --entity-type <type>
  --entity-id <id>
  --source-asset-id <id>          Repeatable
  --source-asset-ids <csv>        Comma-separated alternative
  --parent-id <notebookId>        Create as a child of an accessible Notebook item

update Options:
  --title <text>
  --description <text>
  --owner-user-id <userId>
  --status <status>
  --tag <value>                   Repeatable
  --tags <csv>                    Comma-separated alternative

move Options:
  --parent-id <notebookId>        New accessible parent
  --root                          Move back to the Notebook root
  --sort-order <value>            Optional lexicographic sibling order

create-children Options:
  --pages-file <path>             JSON array of child page definitions
  --pages-json <json>             Inline JSON array alternative
  --request-id <value>            Stable retry key (required)
  --no-append-missing-links       Do not append links that replace no parent text
  --link-section-title <text>     Heading used for appended links

set-markdown Options:
  --file <path>                   Markdown file path
  --markdown <text>               Inline markdown text
  --expected-version <n>
  --conflict-strategy <mode>      overwrite|reject
  --allow-content-loss            Replace the page after a CONTENT_LOSS refusal

link-entity Options:
  --entity-type <type>            contact|company|deal|lead
  --entity-id <id>
  --link-type <value>

Examples:
  synatra-notebook.sh list --type content_idea --page 1 --page-size 20
  synatra-notebook.sh get NOTEBOOK-ID
  synatra-notebook.sh markdown NOTEBOOK-ID
  synatra-notebook.sh create --title "March social idea" --content-type content_idea
  synatra-notebook.sh create --title "Launch memo" --markdown-file ./memo.md
  synatra-notebook.sh create --title "Launch script" --markdown-file ./script.md --parent-id PARENT-ID
  synatra-notebook.sh update NOTEBOOK-ID --title "Updated title" --status archived --tag launch
  synatra-notebook.sh move NOTEBOOK-ID --parent-id NEW-PARENT-ID
  synatra-notebook.sh move NOTEBOOK-ID --root
  synatra-notebook.sh create-children PARENT-ID --pages-file ./child-pages.json --request-id launch-children-v1
  synatra-notebook.sh set-markdown NOTEBOOK-ID --file ./updated.md --expected-version 3 --conflict-strategy reject
  synatra-notebook.sh link-entity NOTEBOOK-ID --entity-type contact --entity-id CONTACT-ID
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

read_file_content() {
  local file_path="$1"
  if [[ ! -f "$file_path" ]]; then
    echo "Error: file not found: $file_path" >&2
    exit 1
  fi
  cat "$file_path"
}

merge_csv_into_array() {
  local current_json="$1"
  local key="$2"
  local csv="$3"
  if [[ -z "$csv" ]]; then
    echo "$current_json"
    return
  fi
  local csv_array
  csv_array=$(printf '%s' "$csv" | tr ',' '\n' | sed '/^[[:space:]]*$/d' | jq -R . | jq -s .)
  echo "$current_json" | jq --arg k "$key" --argjson extra "$csv_array" '
    . + {($k): (((.[$k] // []) + $extra) | map(select(. != "")) | unique)}
  '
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

add_number_field() {
  local json="$1"
  local key="$2"
  local value="$3"
  if [[ -z "$value" ]]; then
    echo "$json"
  else
    echo "$json" | jq --arg k "$key" --argjson v "$value" '. + {($k): $v}'
  fi
}

append_array_value() {
  local json="$1"
  local key="$2"
  local value="$3"
  if [[ -z "$value" ]]; then
    echo "$json"
  else
    echo "$json" | jq --arg k "$key" --arg v "$value" '
      . + {($k): (((.[$k] // []) + [$v]) | map(select(. != "")) | unique)}
    '
  fi
}

build_list_url() {
  local url="${BASE_URL}/api/v1/synatra/notebook/items"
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
      --type) add_query_param "type" "$2"; shift 2 ;;
      --status) add_query_param "status" "$2"; shift 2 ;;
      --owner-id) add_query_param "ownerId" "$2"; shift 2 ;;
      --stage-id) add_query_param "stageId" "$2"; shift 2 ;;
      --search) add_query_param "search" "$2"; shift 2 ;;
      --page) add_query_param "page" "$2"; shift 2 ;;
      --page-size) add_query_param "pageSize" "$2"; shift 2 ;;
      --sort-by) add_query_param "sortBy" "$2"; shift 2 ;;
      --sort-order) add_query_param "sortOrder" "$2"; shift 2 ;;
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

command_get() {
  local notebook_id="${1:-}"
  if [[ -z "$notebook_id" ]]; then
    echo "Error: notebookId is required" >&2
    exit 1
  fi
  request_json "GET" "${BASE_URL}/api/v1/synatra/notebook/items/${notebook_id}"
  print_or_fail "get"
}

command_markdown() {
  local notebook_id="${1:-}"
  if [[ -z "$notebook_id" ]]; then
    echo "Error: notebookId is required" >&2
    exit 1
  fi
  request_json "GET" "${BASE_URL}/api/v1/synatra/notebook/items/${notebook_id}/markdown"
  print_or_fail "markdown"
}

command_create() {
  local title=""
  local description=""
  local content_type=""
  local owner_user_id=""
  local status=""
  local markdown_text=""
  local markdown_file=""
  local entity_type=""
  local entity_id=""
  local source_asset_ids_csv=""
  local parent_id=""
  local payload='{}'

  while [[ $# -gt 0 ]]; do
    case "$1" in
      --title) title="$2"; shift 2 ;;
      --description) description="$2"; shift 2 ;;
      --content-type) content_type="$2"; shift 2 ;;
      --owner-user-id) owner_user_id="$2"; shift 2 ;;
      --status) status="$2"; shift 2 ;;
      --tag) payload=$(append_array_value "$payload" "tags" "$2"); shift 2 ;;
      --tags) payload=$(merge_csv_into_array "$payload" "tags" "$2"); shift 2 ;;
      --markdown) markdown_text="$2"; shift 2 ;;
      --markdown-file) markdown_file="$2"; shift 2 ;;
      --entity-type) entity_type="$2"; shift 2 ;;
      --entity-id) entity_id="$2"; shift 2 ;;
      --source-asset-id) payload=$(append_array_value "$payload" "sourceAssetIds" "$2"); shift 2 ;;
      --source-asset-ids) source_asset_ids_csv="$2"; shift 2 ;;
      --parent-id) parent_id="$2"; shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done

  if [[ -z "$title" ]]; then
    echo "Error: --title is required" >&2
    exit 1
  fi
  if [[ -n "$markdown_text" && -n "$markdown_file" ]]; then
    echo "Error: use only one of --markdown or --markdown-file" >&2
    exit 1
  fi
  if [[ -n "$entity_type" && -z "$entity_id" ]]; then
    echo "Error: --entity-id is required when --entity-type is provided" >&2
    exit 1
  fi
  if [[ -n "$entity_id" && -z "$entity_type" ]]; then
    echo "Error: --entity-type is required when --entity-id is provided" >&2
    exit 1
  fi
  if [[ -n "$markdown_file" ]]; then
    markdown_text=$(read_file_content "$markdown_file")
  fi

  payload=$(add_string_field "$payload" "title" "$title")
  payload=$(add_string_field "$payload" "description" "$description")
  payload=$(add_string_field "$payload" "contentType" "$content_type")
  payload=$(add_string_field "$payload" "ownerUserId" "$owner_user_id")
  payload=$(add_string_field "$payload" "status" "$status")
  payload=$(add_string_field "$payload" "markdown" "$markdown_text")
  payload=$(add_string_field "$payload" "entityType" "$entity_type")
  payload=$(add_string_field "$payload" "entityId" "$entity_id")
  payload=$(merge_csv_into_array "$payload" "sourceAssetIds" "$source_asset_ids_csv")
  payload=$(add_string_field "$payload" "parentContentItemId" "$parent_id")

  request_json "POST" "${BASE_URL}/api/v1/synatra/notebook/items" "$payload" "true"
  print_or_fail "create"
}

command_move() {
  local notebook_id="${1:-}"
  shift || true
  if [[ -z "$notebook_id" ]]; then
    echo "Error: notebookId is required" >&2
    exit 1
  fi

  local parent_id=""
  local move_to_root=0
  local sort_order=""
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --parent-id) parent_id="$2"; shift 2 ;;
      --root) move_to_root=1; shift ;;
      --sort-order) sort_order="$2"; shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done
  if [[ -n "$parent_id" && $move_to_root -eq 1 ]]; then
    echo "Error: use only one of --parent-id or --root" >&2
    exit 1
  fi
  if [[ -z "$parent_id" && $move_to_root -eq 0 ]]; then
    echo "Error: one of --parent-id or --root is required" >&2
    exit 1
  fi

  local payload
  if [[ $move_to_root -eq 1 ]]; then
    payload='{"parentContentItemId":null}'
  else
    payload=$(jq -n --arg parent "$parent_id" '{parentContentItemId:$parent}')
  fi
  payload=$(add_string_field "$payload" "sortOrder" "$sort_order")

  request_json "POST" "${BASE_URL}/api/v1/synatra/notebook/items/${notebook_id}/move" "$payload" "true"
  print_or_fail "move"
}

command_create_children() {
  local parent_id="${1:-}"
  shift || true
  if [[ -z "$parent_id" ]]; then
    echo "Error: parent notebookId is required" >&2
    exit 1
  fi

  local pages_file=""
  local pages_json=""
  local request_id=""
  local append_missing_links=true
  local link_section_title=""
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --pages-file) pages_file="$2"; shift 2 ;;
      --pages-json) pages_json="$2"; shift 2 ;;
      --request-id) request_id="$2"; shift 2 ;;
      --no-append-missing-links) append_missing_links=false; shift ;;
      --link-section-title) link_section_title="$2"; shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done
  if [[ -n "$pages_file" && -n "$pages_json" ]]; then
    echo "Error: use only one of --pages-file or --pages-json" >&2
    exit 1
  fi
  if [[ -z "$pages_file" && -z "$pages_json" ]]; then
    echo "Error: one of --pages-file or --pages-json is required" >&2
    exit 1
  fi
  if [[ -n "$pages_file" ]]; then
    pages_json=$(read_file_content "$pages_file")
  fi
  if ! printf '%s' "$pages_json" | jq -e 'type == "array" and length >= 1 and length <= 30' >/dev/null; then
    echo "Error: pages input must be a JSON array containing 1 to 30 entries" >&2
    exit 1
  fi

  if [[ -z "$request_id" ]]; then
    echo "Error: --request-id is required so retries cannot create duplicate child pages" >&2
    exit 1
  fi
  local payload
  payload=$(jq -n \
    --arg requestId "$request_id" \
    --argjson pages "$pages_json" \
    --argjson appendMissingLinks "$append_missing_links" \
    '{requestId:$requestId,pages:$pages,appendMissingLinks:$appendMissingLinks}')
  payload=$(add_string_field "$payload" "linkSectionTitle" "$link_section_title")

  request_json "POST" "${BASE_URL}/api/v1/synatra/notebook/items/${parent_id}/nested-pages" "$payload" "true"
  print_or_fail "create-children"
}

command_update() {
  local notebook_id="${1:-}"
  shift || true
  if [[ -z "$notebook_id" ]]; then
    echo "Error: notebookId is required" >&2
    exit 1
  fi

  local title=""
  local description=""
  local owner_user_id=""
  local status=""
  local payload='{}'

  while [[ $# -gt 0 ]]; do
    case "$1" in
      --title) title="$2"; shift 2 ;;
      --description) description="$2"; shift 2 ;;
      --owner-user-id) owner_user_id="$2"; shift 2 ;;
      --status) status="$2"; shift 2 ;;
      --tag) payload=$(append_array_value "$payload" "tags" "$2"); shift 2 ;;
      --tags) payload=$(merge_csv_into_array "$payload" "tags" "$2"); shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done

  payload=$(add_string_field "$payload" "title" "$title")
  payload=$(add_string_field "$payload" "description" "$description")
  payload=$(add_string_field "$payload" "ownerUserId" "$owner_user_id")
  payload=$(add_string_field "$payload" "status" "$status")

  if [[ "$payload" == "{}" ]]; then
    echo "Error: no update fields provided" >&2
    exit 1
  fi

  request_json "PATCH" "${BASE_URL}/api/v1/synatra/notebook/items/${notebook_id}" "$payload" "true"
  print_or_fail "update"
}

command_set_markdown() {
  local notebook_id="${1:-}"
  shift || true
  if [[ -z "$notebook_id" ]]; then
    echo "Error: notebookId is required" >&2
    exit 1
  fi

  local file_path=""
  local markdown_text=""
  local expected_version=""
  local conflict_strategy=""
  local allow_content_loss=""
  local payload='{}'

  while [[ $# -gt 0 ]]; do
    case "$1" in
      --file) file_path="$2"; shift 2 ;;
      --markdown) markdown_text="$2"; shift 2 ;;
      --expected-version) expected_version="$2"; shift 2 ;;
      --conflict-strategy) conflict_strategy="$2"; shift 2 ;;
      --allow-content-loss) allow_content_loss="true"; shift ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done

  if [[ -n "$file_path" && -n "$markdown_text" ]]; then
    echo "Error: use only one of --file or --markdown" >&2
    exit 1
  fi
  if [[ -z "$file_path" && -z "$markdown_text" ]]; then
    echo "Error: one of --file or --markdown is required" >&2
    exit 1
  fi
  if [[ -n "$file_path" ]]; then
    markdown_text=$(read_file_content "$file_path")
  fi

  payload=$(add_string_field "$payload" "markdown" "$markdown_text")
  payload=$(add_number_field "$payload" "expectedVersion" "$expected_version")
  payload=$(add_string_field "$payload" "conflictStrategy" "$conflict_strategy")
  # The number helper passes raw JSON, so "true" becomes a boolean.
  payload=$(add_number_field "$payload" "allowContentLoss" "$allow_content_loss")

  request_json "PUT" "${BASE_URL}/api/v1/synatra/notebook/items/${notebook_id}/markdown" "$payload" "true"
  print_or_fail "set-markdown"
}

command_link_entity() {
  local notebook_id="${1:-}"
  shift || true
  if [[ -z "$notebook_id" ]]; then
    echo "Error: notebookId is required" >&2
    exit 1
  fi

  local entity_type=""
  local entity_id=""
  local link_type=""
  local payload='{}'

  while [[ $# -gt 0 ]]; do
    case "$1" in
      --entity-type) entity_type="$2"; shift 2 ;;
      --entity-id) entity_id="$2"; shift 2 ;;
      --link-type) link_type="$2"; shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done

  if [[ -z "$entity_type" || -z "$entity_id" ]]; then
    echo "Error: --entity-type and --entity-id are required" >&2
    exit 1
  fi

  payload=$(add_string_field "$payload" "entityType" "$entity_type")
  payload=$(add_string_field "$payload" "entityId" "$entity_id")
  payload=$(add_string_field "$payload" "linkType" "$link_type")

  request_json "POST" "${BASE_URL}/api/v1/synatra/notebook/items/${notebook_id}/entity-links" "$payload" "true"
  print_or_fail "link-entity"
}

case "${1:-}" in
  list)
    shift
    command_list "$@"
    ;;
  get)
    shift
    command_get "$@"
    ;;
  markdown)
    shift
    command_markdown "$@"
    ;;
  create)
    shift
    command_create "$@"
    ;;
  update)
    shift
    command_update "$@"
    ;;
  move)
    shift
    command_move "$@"
    ;;
  create-children)
    shift
    command_create_children "$@"
    ;;
  set-markdown)
    shift
    command_set_markdown "$@"
    ;;
  link-entity)
    shift
    command_link_entity "$@"
    ;;
  *)
    echo "Error: Unknown command '${1:-}'" >&2
    usage
    exit 1
    ;;
esac
