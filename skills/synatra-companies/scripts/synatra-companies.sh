#!/bin/bash
#
# Synatra Companies CLI Helper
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

eval "$(extract_env_flag "$@")"
resolve_synatra_env "$ENV_ARG"

CURL_BASE=(-s -H "Authorization: Bearer $API_KEY" -H "Content-Type: application/json")
ENV_PREFIX=$(print_env_prefix)

usage() {
  cat << 'USAGE'
Synatra Companies CLI

Usage: synatra-companies.sh [--env <workspace>] <command> [options]

Commands:
  list                  List companies
  get <companyId>       Get one company
  create                Create a company (--confirm yes required)
  upsert-by-external-id Create/update by external identity (--confirm yes required)
  update <companyId>    Update a company (--confirm yes required)
  delete <companyId>    Delete a company (--confirm yes required)

List Options:
  --search <term>       Search companies
  --owner-id <userId>
  --team-id <id>
  --territory-id <id>
  --pipeline-id <id>
  --stage-id <id>
  --sort-by <field>
  --sort-order <asc|desc>
  --limit <n>           Page size (default: 50, max: 100)
  --cursor <token>      Opaque cursor from the previous response

Write Options:
  --name <value>        (required for create)
  --domain <value>
  --website <value>
  --phone <value>
  --email <value>
  --industry <value>
  --city <value>
  --state <value>
  --country <value>
  --tag <value>         (repeatable)
  --source <value>      (upsert-by-external-id required)
  --source-config-id <value> (upsert-by-external-id required)
  --external-id <keyType:value> (repeatable, e.g. external_id:123)
  --metadata-json <json> (upsert-by-external-id only)
  --confirm yes
USAGE
}

require_api_key() {
  if [[ -z "${API_KEY:-}" ]]; then
    echo "Error: No API key found for workspace '${SYNATRA_ENV}'." >&2
    echo "Set SYNATRA_API_KEY or configure ${SYNATRA_ASSISTANT_CONFIG_FILE}." >&2
    exit 1
  fi
}

require_confirm() {
  local confirm="$1"
  if [[ "$confirm" != "yes" ]]; then
    echo "Error: write command requires --confirm yes" >&2
    exit 1
  fi
}

append_query_param() {
  local query="$1"
  local key="$2"
  local value="$3"
  if [[ -z "$value" ]]; then
    echo "$query"
    return
  fi
  local encoded
  encoded=$(printf '%s' "$value" | jq -sRr @uri)
  if [[ -z "$query" ]]; then
    echo "?${key}=${encoded}"
  else
    echo "${query}&${key}=${encoded}"
  fi
}

json_body() {
  local tags_json="[]"
  if [[ ${#TAGS[@]} -gt 0 ]]; then
    tags_json=$(printf '%s\n' "${TAGS[@]}" | jq -R . | jq -s .)
  fi
  jq -n \
    --arg name "${NAME:-}" \
    --arg domain "${DOMAIN:-}" \
    --arg website "${WEBSITE:-}" \
    --arg phone "${PHONE:-}" \
    --arg email "${EMAIL:-}" \
    --arg industry "${INDUSTRY:-}" \
    --arg city "${CITY:-}" \
    --arg state "${STATE:-}" \
    --arg country "${COUNTRY:-}" \
    --argjson tags "$tags_json" \
    '{
      name: (if $name == "" then null else $name end),
      domain: (if $domain == "" then null else $domain end),
      website: (if $website == "" then null else $website end),
      phone: (if $phone == "" then null else $phone end),
      email: (if $email == "" then null else $email end),
      industry: (if $industry == "" then null else $industry end),
      city: (if $city == "" then null else $city end),
      state: (if $state == "" then null else $state end),
      country: (if $country == "" then null else $country end),
      tags: (if ($tags | length) == 0 then null else $tags end)
    } | with_entries(select(.value != null))'
}

upsert_json_body() {
  local tags_json="[]"
  if [[ ${#TAGS[@]} -gt 0 ]]; then
    tags_json=$(printf '%s\n' "${TAGS[@]}" | jq -R . | jq -s .)
  fi
  local external_ids_json="[]"
  if [[ ${#EXTERNAL_IDS[@]} -gt 0 ]]; then
    external_ids_json=$(printf '%s\n' "${EXTERNAL_IDS[@]}" | jq -R 'split(":") | {keyType: .[0], value: (.[1:] | join(":"))}' | jq -s .)
  fi
  local metadata_json="null"
  if [[ -n "${METADATA_JSON:-}" ]]; then
    metadata_json=$(printf '%s' "$METADATA_JSON" | jq .)
  fi
  jq -n \
    --arg source "${SOURCE:-}" \
    --arg sourceConfigId "${SOURCE_CONFIG_ID:-}" \
    --arg name "${NAME:-}" \
    --arg domain "${DOMAIN:-}" \
    --arg website "${WEBSITE:-}" \
    --arg phone "${PHONE:-}" \
    --arg email "${EMAIL:-}" \
    --arg industry "${INDUSTRY:-}" \
    --arg city "${CITY:-}" \
    --arg state "${STATE:-}" \
    --arg country "${COUNTRY:-}" \
    --argjson tags "$tags_json" \
    --argjson externalIdentifiers "$external_ids_json" \
    --argjson metadata "$metadata_json" \
    '{
      source: (if $source == "" then null else $source end),
      sourceConfigId: (if $sourceConfigId == "" then null else $sourceConfigId end),
      externalIdentifiers: $externalIdentifiers,
      name: (if $name == "" then null else $name end),
      domain: (if $domain == "" then null else $domain end),
      website: (if $website == "" then null else $website end),
      phone: (if $phone == "" then null else $phone end),
      email: (if $email == "" then null else $email end),
      industry: (if $industry == "" then null else $industry end),
      city: (if $city == "" then null else $city end),
      state: (if $state == "" then null else $state end),
      country: (if $country == "" then null else $country end),
      tags: (if ($tags | length) == 0 then null else $tags end),
      metadata: (if $metadata == null then null else $metadata end)
    } | with_entries(select(.value != null))'
}

parse_company_fields() {
  NAME=""
  DOMAIN=""
  WEBSITE=""
  PHONE=""
  EMAIL=""
  INDUSTRY=""
  CITY=""
  STATE=""
  COUNTRY=""
  TAGS=()
  CONFIRM=""

  while [[ $# -gt 0 ]]; do
    case "$1" in
      --name) NAME="$2"; shift 2 ;;
      --domain) DOMAIN="$2"; shift 2 ;;
      --website) WEBSITE="$2"; shift 2 ;;
      --phone) PHONE="$2"; shift 2 ;;
      --email) EMAIL="$2"; shift 2 ;;
      --industry) INDUSTRY="$2"; shift 2 ;;
      --city) CITY="$2"; shift 2 ;;
      --state) STATE="$2"; shift 2 ;;
      --country) COUNTRY="$2"; shift 2 ;;
      --tag) TAGS+=("$2"); shift 2 ;;
      --confirm) CONFIRM="$2"; shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done
}

parse_upsert_company_fields() {
  NAME=""
  DOMAIN=""
  WEBSITE=""
  PHONE=""
  EMAIL=""
  INDUSTRY=""
  CITY=""
  STATE=""
  COUNTRY=""
  TAGS=()
  CONFIRM=""
  SOURCE=""
  SOURCE_CONFIG_ID=""
  EXTERNAL_IDS=()
  METADATA_JSON=""

  while [[ $# -gt 0 ]]; do
    case "$1" in
      --name) NAME="$2"; shift 2 ;;
      --domain) DOMAIN="$2"; shift 2 ;;
      --website) WEBSITE="$2"; shift 2 ;;
      --phone) PHONE="$2"; shift 2 ;;
      --email) EMAIL="$2"; shift 2 ;;
      --industry) INDUSTRY="$2"; shift 2 ;;
      --city) CITY="$2"; shift 2 ;;
      --state) STATE="$2"; shift 2 ;;
      --country) COUNTRY="$2"; shift 2 ;;
      --tag) TAGS+=("$2"); shift 2 ;;
      --source) SOURCE="$2"; shift 2 ;;
      --source-config-id) SOURCE_CONFIG_ID="$2"; shift 2 ;;
      --external-id) EXTERNAL_IDS+=("$2"); shift 2 ;;
      --metadata-json) METADATA_JSON="$2"; shift 2 ;;
      --confirm) CONFIRM="$2"; shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done
}

list_companies() {
  local search=""
  local owner_id=""
  local team_id=""
  local territory_id=""
  local pipeline_id=""
  local stage_id=""
  local sort_by=""
  local sort_order=""
  local limit="50"
  local cursor=""

  while [[ $# -gt 0 ]]; do
    case "$1" in
      --search) search="$2"; shift 2 ;;
      --owner-id) owner_id="$2"; shift 2 ;;
      --team-id) team_id="$2"; shift 2 ;;
      --territory-id) territory_id="$2"; shift 2 ;;
      --pipeline-id) pipeline_id="$2"; shift 2 ;;
      --stage-id) stage_id="$2"; shift 2 ;;
      --sort-by) sort_by="$2"; shift 2 ;;
      --sort-order) sort_order="$2"; shift 2 ;;
      --limit) limit="$2"; shift 2 ;;
      --cursor) cursor="$2"; shift 2 ;;
      *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
  done

  local query=""
  query=$(append_query_param "$query" "limit" "$limit")
  query=$(append_query_param "$query" "cursor" "$cursor")
  query=$(append_query_param "$query" "search" "$search")
  query=$(append_query_param "$query" "ownerId" "$owner_id")
  query=$(append_query_param "$query" "teamId" "$team_id")
  query=$(append_query_param "$query" "territoryId" "$territory_id")
  query=$(append_query_param "$query" "lifecyclePipelineId" "$pipeline_id")
  query=$(append_query_param "$query" "lifecycleStageId" "$stage_id")
  query=$(append_query_param "$query" "sortBy" "$sort_by")
  query=$(append_query_param "$query" "sortOrder" "$sort_order")

  [[ -n "$ENV_PREFIX" ]] && echo "${ENV_PREFIX}Listing companies from ${BASE_URL}" >&2
  synatra_curl "${CURL_BASE[@]}" "${BASE_URL}/api/v1/synatra/companies${query}" | jq .
}

get_company() {
  local company_id="${1:-}"
  if [[ -z "$company_id" ]]; then
    echo "Error: company ID is required" >&2
    exit 1
  fi
  synatra_curl "${CURL_BASE[@]}" "${BASE_URL}/api/v1/synatra/companies/${company_id}" | jq .
}

create_company() {
  parse_company_fields "$@"
  require_confirm "$CONFIRM"
  if [[ -z "$NAME" ]]; then
    echo "Error: --name is required" >&2
    exit 1
  fi
  json_body | synatra_curl "${CURL_BASE[@]}" -X POST --data @- "${BASE_URL}/api/v1/synatra/companies" | jq .
}

upsert_company_by_external_id() {
  parse_upsert_company_fields "$@"
  require_confirm "$CONFIRM"
  if [[ -z "$NAME" ]]; then
    echo "Error: --name is required" >&2
    exit 1
  fi
  if [[ -z "$SOURCE" ]]; then
    echo "Error: --source is required" >&2
    exit 1
  fi
  if [[ -z "$SOURCE_CONFIG_ID" ]]; then
    echo "Error: --source-config-id is required" >&2
    exit 1
  fi
  if [[ ${#EXTERNAL_IDS[@]} -lt 1 ]]; then
    echo "Error: at least one --external-id keyType:value is required" >&2
    exit 1
  fi
  upsert_json_body | synatra_curl "${CURL_BASE[@]}" -X POST --data @- "${BASE_URL}/api/v1/synatra/companies/upsert-by-external-id" | jq .
}

update_company() {
  local company_id="${1:-}"
  if [[ -z "$company_id" ]]; then
    echo "Error: company ID is required" >&2
    exit 1
  fi
  shift
  parse_company_fields "$@"
  require_confirm "$CONFIRM"
  json_body | synatra_curl "${CURL_BASE[@]}" -X PATCH --data @- "${BASE_URL}/api/v1/synatra/companies/${company_id}" | jq .
}

delete_company() {
  local company_id="${1:-}"
  if [[ -z "$company_id" ]]; then
    echo "Error: company ID is required" >&2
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
  require_confirm "$confirm"
  synatra_curl "${CURL_BASE[@]}" -X DELETE "${BASE_URL}/api/v1/synatra/companies/${company_id}"
}

if [[ "${1:-}" == "-h" || "${1:-}" == "--help" || "${1:-}" == "help" || -z "${1:-}" ]]; then
  usage
  exit 0
fi

require_api_key

case "${1:-}" in
  list) shift; list_companies "$@" ;;
  get) shift; get_company "$@" ;;
  create) shift; create_company "$@" ;;
  upsert-by-external-id) shift; upsert_company_by_external_id "$@" ;;
  update) shift; update_company "$@" ;;
  delete) shift; delete_company "$@" ;;
  *) echo "Error: unknown command '$1'" >&2; usage; exit 1 ;;
esac
